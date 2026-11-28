package com.zeka.woph

import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import io.flutter.plugin.common.EventChannel
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.CookieManager
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.os.Bundle
import android.os.Build
import android.Manifest
import android.content.pm.PackageManager
import android.content.Intent
import android.speech.SpeechRecognizer
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import androidx.core.content.FileProvider
import java.io.File

class MainActivity : FlutterActivity() {
    private var billing: BillingBridge? = null
    private var events: EventChannel.EventSink? = null
    private var narrator: TextToSpeech? = null
    private var narratorReady = false
    private var narrationResult: MethodChannel.Result? = null
    private var narrationId: String? = null
    private var narrationSerial = 0
    private fun finishNarration(id:String?,ok:Boolean) {
        runOnUiThread { if(id==narrationId){val pending=narrationResult;narrationResult=null;narrationId=null;pending?.success(ok)} }
    }
    private var recognizer: SpeechRecognizer? = null
    private var recognitionResult: MethodChannel.Result? = null
    private var voicedFrames = 0
    private val partials = mutableListOf<String>()
    override fun configureFlutterEngine(engine: FlutterEngine) {
        super.configureFlutterEngine(engine)
        MethodChannel(engine.dartExecutor.binaryMessenger,"woph/share").setMethodCallHandler { call,result ->
            val bytes=call.arguments as? ByteArray
            if(call.method!="achievement")result.notImplemented()
            else if(bytes==null||bytes.size>2*1024*1024)result.error("image","Invalid card image",null)
            else {
                try {
                    val directory=File(cacheDir,"woph-share");directory.mkdirs()
                    val image=File(directory,"woph-little-discovery.png");image.writeBytes(bytes)
                    val uri=FileProvider.getUriForFile(this,"$packageName.share",image)
                    startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply { type="image/png";putExtra(Intent.EXTRA_STREAM,uri);addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION) },"WOPH"))
                    result.success(null)
                }catch(e:Exception){result.error("share","Could not open sharing",null)}
            }
        }
        MethodChannel(engine.dartExecutor.binaryMessenger,"woph/migration").setMethodCallHandler { call,result ->
            if(call.method!="readLegacyStorage") { result.notImplemented() }
            else if(packageName!="com.zeka.woph") { result.success(null) }
            else {
                // A one-time local export, never a rendering fallback for Flutter.
                val view=WebView(this)
                var finished=false
                fun finish(value:String?) { if(!finished){finished=true;result.success(value);view.stopLoading();view.destroy()} }
                view.settings.javaScriptEnabled=true
                view.settings.domStorageEnabled=true
                view.settings.allowFileAccess=false
                view.settings.allowContentAccess=false
                CookieManager.getInstance().setAcceptThirdPartyCookies(view,false)
                view.webViewClient=object:WebViewClient(){
                    override fun onPageFinished(webView:WebView,url:String){
                        if(Uri.parse(url).scheme!="https"||Uri.parse(url).host!="woph.zeka.co.id"){finish(null);return}
                        webView.evaluateJavascript("JSON.stringify(Object.assign(Object.fromEntries(['woph-practice-v1','woph-wardrobe-v1','woph-created-books-v1','woph-music-v1'].map(k=>[k,localStorage.getItem(k)])),{'woph-limit-settings-v1':JSON.stringify((v=>({enabled:v.enabled,elapsed:v.elapsed,locked:v.locked}))(JSON.parse(localStorage.getItem('woph-family-lock-v1')||'{}')))}))") { value -> finish(value) }
                    }
                }
                Handler(Looper.getMainLooper()).postDelayed({finish(null)},20000)
                view.loadUrl("https://woph.zeka.co.id/privacy")
            }
        }
        narrator = TextToSpeech(this) { status -> narratorReady = status == TextToSpeech.SUCCESS }
        narrator?.setOnUtteranceProgressListener(object:UtteranceProgressListener(){
            override fun onStart(id:String?) {}
            override fun onDone(id:String?) { finishNarration(id,true) }
            override fun onError(id:String?) { finishNarration(id,false) }
        })
        MethodChannel(engine.dartExecutor.binaryMessenger,"woph/speech").setMethodCallHandler { call,result ->
            if(call.method=="stop") { recognizer?.cancel();recognizer?.destroy();recognizer=null;recognitionResult?.success(mapOf("stopped" to true));recognitionResult=null;result.success(null) }
            else if(call.method!="listen") result.notImplemented()
            else if(Build.VERSION.SDK_INT<31 || !SpeechRecognizer.isOnDeviceRecognitionAvailable(this)) result.success(mapOf("available" to false))
            else if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO),731);result.success(mapOf("permissionRequested" to true))}
            else if(recognitionResult!=null) result.error("busy","Speech practice is already listening.",null)
            else {
                narrator?.stop()
                recognizer=SpeechRecognizer.createOnDeviceSpeechRecognizer(this)
                recognitionResult=result
                voicedFrames=0;partials.clear()
                fun finish(value:Map<String,Any>) { if(recognitionResult!==result)return;val pending=recognitionResult;recognitionResult=null;recognizer?.destroy();recognizer=null;pending?.success(value) }
                recognizer?.setRecognitionListener(object:RecognitionListener{
                    override fun onReadyForSpeech(params:Bundle?) {}
                    override fun onBeginningOfSpeech() {}
                    override fun onRmsChanged(rmsdB:Float) { if(rmsdB>6f) voicedFrames++ }
                    override fun onBufferReceived(buffer:ByteArray?) {}
                    override fun onEndOfSpeech() {}
                    override fun onError(error:Int) { finish(mapOf("available" to true,"error" to error,"voiced" to (voicedFrames>8),"alternatives" to partials.toList())) }
                    override fun onResults(results:Bundle?) { val all=(results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) ?: arrayListOf<String>())+partials; finish(mapOf("available" to true,"heard" to (all.firstOrNull() ?: ""),"alternatives" to all.distinct(),"voiced" to (voicedFrames>8))) }
                    override fun onPartialResults(partialResults:Bundle?) { partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.filter { it.isNotBlank() }?.let { partials.addAll(it) } }
                    override fun onEvent(eventType:Int,params:Bundle?) {}
                })
                recognizer?.startListening(Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE,if(call.argument<String>("language")=="id") "id-ID" else "en-US")
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true)
                    // Children speak slowly and pause mid-word: ask for several guesses,
                    // partial results and a longer silence window. Audio is never retained.
                    putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,5)
                    putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,true)
                    putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS,1800L)
                    putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS,1500L)
                    val target=call.argument<String>("target")
                    if(Build.VERSION.SDK_INT>=33 && !target.isNullOrBlank()) putStringArrayListExtra(RecognizerIntent.EXTRA_BIASING_STRINGS,arrayListOf(target))
                })
                Handler(Looper.getMainLooper()).postDelayed({if(recognitionResult===result){recognizer?.cancel();finish(mapOf("timeout" to true))}},15000)
            }
        }
        MethodChannel(engine.dartExecutor.binaryMessenger,"woph/audio").setMethodCallHandler { call,result ->
            when(call.method) {
                "stop" -> { finishNarration(narrationId,false);narrator?.stop();result.success(null) }
                "speak" -> {
                    if(!narratorReady) { result.success(false) }
                    else {
                        val locale=if(call.argument<String>("language")=="id") Locale.forLanguageTag("id-ID") else Locale.US
                        val supported=narrator?.setLanguage(locale) ?: TextToSpeech.LANG_NOT_SUPPORTED
                        if(supported < 0) result.success(false)
                        else {
                            narrator?.setSpeechRate(0.85f)
                            narrator?.setPitch(1.04f)
                            finishNarration(narrationId,false)
                            val id="woph-guide-${++narrationSerial}"
                            narrationResult=result;narrationId=id
                            if(narrator?.speak(call.argument<String>("text") ?: "",TextToSpeech.QUEUE_FLUSH,null,id)!=TextToSpeech.SUCCESS)finishNarration(id,false)
                            else Handler(Looper.getMainLooper()).postDelayed({finishNarration(id,false)},25000)
                        }
                    }
                }
                else -> result.notImplemented()
            }
        }
        EventChannel(engine.dartExecutor.binaryMessenger, "woph/billing/events")
            .setStreamHandler(object : EventChannel.StreamHandler {
                override fun onListen(arguments: Any?, sink: EventChannel.EventSink) { events = sink }
                override fun onCancel(arguments: Any?) { events = null }
            })
        MethodChannel(engine.dartExecutor.binaryMessenger, "woph/billing")
            .setMethodCallHandler { call, result ->
                // Preview is deliberately unable to charge or restore another package's purchases.
                if (packageName != "com.zeka.woph") {
                    result.error("preview-package", "Billing requires the production package and Play test track.", null)
                } else {
                    val bridge = billing ?: BillingBridge(this) { event ->
                        runOnUiThread { events?.success(event.toString()) }
                    }.also { billing = it }
                    when(call.method) {
                        "manage" -> { startActivity(Intent(Intent.ACTION_VIEW,Uri.parse("https://play.google.com/store/account/subscriptions?sku=woph_family&package=com.zeka.woph")));result.success(null) }
                        "catalog" -> { bridge.catalog("woph_family"); result.success(null) }
                        "restore" -> { bridge.restore(); result.success(null) }
                        "purchase" -> {
                            bridge.purchasePlan("woph_family", call.argument<String>("basePlanId") ?: "",
                                call.argument<String>("offerToken") ?: "", call.argument<String>("accountHash") ?: "")
                            result.success(null)
                        }
                        "acknowledge" -> { bridge.acknowledge(call.argument<String>("token") ?: ""); result.success(null) }
                        else -> result.notImplemented()
                    }
                }
            }
    }
    override fun onPause() { finishNarration(narrationId,false);narrator?.stop();recognizer?.cancel();super.onPause() }
    override fun onDestroy() { billing?.close();narrator?.shutdown();recognizer?.destroy();super.onDestroy() }
}
