package com.zeka.woph;

import android.Manifest;

import android.app.Activity;

import android.content.Intent;

import android.content.pm.PackageManager;
import android.content.pm.PackageInfo;

import android.os.Build;

import android.os.Bundle;

import android.speech.RecognitionListener;

import android.speech.RecognizerIntent;

import android.speech.SpeechRecognizer;

import android.speech.tts.TextToSpeech;

import android.speech.tts.UtteranceProgressListener;

import android.speech.tts.Voice;

import android.webkit.JavascriptInterface;

import android.webkit.WebResourceRequest;

import android.webkit.WebSettings;

import android.webkit.WebView;

import android.webkit.WebViewClient;

import android.webkit.WebResourceResponse;

import android.net.Uri;

import android.graphics.Insets;

import android.view.WindowInsets;

import android.view.WindowInsetsController;

import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;

import java.util.Locale;

public class MainActivity extends Activity {

    private WebView web;

    private SpeechRecognizer recognizer;

    private TextToSpeech tts;

    private BillingBridge billing;

    private String pendingLanguage="en";
    private String pendingTarget=null;
    private int voicedFrames=0;
    private final ArrayList<String> partials=new ArrayList<>();

    private boolean ttsReady=false;

    private boolean ttsInitialized=false;

    private String pendingAudioText=null, pendingAudioLanguage=null, pendingAudioId=null;

    private int loudSamples=0;

    private String origin;

    private static boolean supportsImeViewport() {
        PackageInfo provider = WebView.getCurrentWebViewPackage();
        if (provider == null || provider.versionName == null) return false;
        String majorVersion = provider.versionName.split("\\.", 2)[0];
        try {
            return Integer.parseInt(majorVersion) >= 139;
        } catch (NumberFormatException ignored) {
            return false;
        }
    }

    @Override public void onCreate(Bundle saved) {

        super.onCreate(saved);

        origin=BuildConfig.LOCAL_PREVIEW?"https://appassets.androidplatform.net":BuildConfig.SERVER_URL.replaceAll("/+$", "");

        web=new WebView(this);

        FrameLayout safeArea=new FrameLayout(this);

        safeArea.setBackgroundColor(0xffffdf51);

        safeArea.addView(web,new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT,FrameLayout.LayoutParams.MATCH_PARENT));

        setContentView(safeArea);

        if(Build.VERSION.SDK_INT>=30){

            getWindow().setDecorFitsSystemWindows(false);

            final boolean webViewHandlesKeyboard = supportsImeViewport();

            safeArea.setOnApplyWindowInsetsListener((view, insets) -> {
                final int systemTypes = WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout();
                final int handledTypes = webViewHandlesKeyboard
                        ? systemTypes : systemTypes | WindowInsets.Type.ime();
                final Insets padding = insets.getInsets(handledTypes);
                if (view.getPaddingLeft() != padding.left || view.getPaddingTop() != padding.top
                        || view.getPaddingRight() != padding.right || view.getPaddingBottom() != padding.bottom) {
                    view.setPadding(padding.left, padding.top, padding.right, padding.bottom);
                }
                // Keep inset updates flowing. On modern WebView only its visual viewport
                // follows the IME, so the focused form stays in the same layout.
                return new WindowInsets.Builder(insets).setInsets(handledTypes, Insets.NONE).build();
            });

            safeArea.requestApplyInsets();

            safeArea.post(()->{WindowInsetsController controller=getWindow().getInsetsController();if(controller!=null)controller.setSystemBarsAppearance(WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);});

        }

        web.setBackgroundColor(0xfffff8ec);

        WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);

        settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);settings.setMediaPlaybackRequiresUserGesture(false);

        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        web.addJavascriptInterface(new NativeBridge(),"AndroidWoph");

        web.setWebViewClient(new WebViewClient(){

            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){

                if(BuildConfig.LOCAL_PREVIEW&&sameOrigin(request.getUrl())){

                    String path=request.getUrl().getPath();if(path==null||path.equals("/"))path="/index.html";

                    if(path.contains(".."))return new WebResourceResponse("text/plain","UTF-8",new java.io.ByteArrayInputStream(new byte[0]));

                    String mime=path.endsWith(".js")?"application/javascript":path.endsWith(".css")?"text/css":path.endsWith(".html")?"text/html":path.endsWith(".webp")?"image/webp":path.endsWith(".png")?"image/png":path.endsWith(".svg")?"image/svg+xml":path.endsWith(".mp3")?"audio/mpeg":path.endsWith(".json")?"application/json":"application/octet-stream";

                    try{return new WebResourceResponse(mime,"UTF-8",getAssets().open(path.substring(1)));}catch(java.io.IOException e){return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,new java.io.ByteArrayInputStream(new byte[0]));}

                }return null;

            }

            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){return !sameOrigin(request.getUrl());}

            @Override public void onPageFinished(WebView view,String url){if(!sameOrigin(Uri.parse(url)))view.removeJavascriptInterface("AndroidWoph");}

        });

        if(BuildConfig.BILLING_ENABLED)billing=new BillingBridge(this,this::billingEvent);

        tts=new TextToSpeech(this,status->{ttsInitialized=true;ttsReady=status==TextToSpeech.SUCCESS;if(ttsReady)tts.setOnUtteranceProgressListener(new UtteranceProgressListener(){public void onStart(String id){audioEvent(id,"start");}public void onDone(String id){audioEvent(id,"done");js("window.wophAudioDone&&window.wophAudioDone()");}public void onError(String id){audioEvent(id,"error");}});if(pendingAudioText!=null){String text=pendingAudioText,language=pendingAudioLanguage,id=pendingAudioId;pendingAudioText=null;speakLocal(text,language,id);}});

        if(saved!=null)web.restoreState(saved);else web.loadUrl(origin+(BuildConfig.LOCAL_PREVIEW?"/?preview=1":"/"));

    }

    private boolean sameOrigin(Uri uri){Uri allowed=Uri.parse(origin);return allowed.getScheme().equals(uri.getScheme())&&allowed.getHost().equals(uri.getHost())&&allowed.getPort()==uri.getPort();}

    private void js(String code){runOnUiThread(()->{if(web!=null)web.evaluateJavascript(code,null);});}

    private void speechEvent(String status,String text){try{JSONObject o=new JSONObject();o.put("status",status);if(text!=null)o.put("text",text);js("window.wophSpeech&&window.wophSpeech("+o+")");}catch(Exception ignored){}}
    // Sends every recognizer guess plus partials so the web judge can be forgiving with children's speech. Text only; audio is never retained.
    private void speechResult(ArrayList<String> words){try{ArrayList<String> all=new ArrayList<>();if(words!=null)all.addAll(words);for(String p:partials)if(!all.contains(p))all.add(p);JSONObject o=new JSONObject();o.put("status","result");o.put("text",all.isEmpty()?"":all.get(0));o.put("alternatives",new JSONArray(all));o.put("voiced",voicedFrames>8);js("window.wophSpeech&&window.wophSpeech("+o+")");}catch(Exception ignored){}}

    private void billingEvent(JSONObject result){js("window.wophNativeBilling&&window.wophNativeBilling("+result+")");}

    private void billingDisabled(){js("window.wophNativeBilling&&window.wophNativeBilling({error:'Purchases are disabled in this test build'})");}

    private void stopRecognizer(){if(recognizer!=null){recognizer.cancel();recognizer.destroy();recognizer=null;}}

    private void listenLocal(String language,String target){

        if(Build.VERSION.SDK_INT<31||!SpeechRecognizer.isOnDeviceRecognitionAvailable(this)){speechEvent("unavailable",null);return;}

        if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){pendingLanguage=language;pendingTarget=target;requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},40);return;}

        stopRecognizer();loudSamples=0;voicedFrames=0;partials.clear();recognizer=SpeechRecognizer.createOnDeviceSpeechRecognizer(this);

        recognizer.setRecognitionListener(new RecognitionListener(){

            public void onReadyForSpeech(Bundle p){}public void onBeginningOfSpeech(){}public void onRmsChanged(float rms){if(rms>12)loudSamples++;if(rms>6)voicedFrames++;}public void onBufferReceived(byte[] bytes){} // Never retain audio buffers.

            public void onEndOfSpeech(){speechEvent("processing",null);}

            public void onError(int e){String status=e==SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS?"denied":e==SpeechRecognizer.ERROR_NETWORK||e==SpeechRecognizer.ERROR_NETWORK_TIMEOUT?"network":e==SpeechRecognizer.ERROR_SPEECH_TIMEOUT?"noinput":loudSamples>20?"noise":"unreadable";speechEvent(status,null);stopRecognizer();}

            public void onResults(Bundle b){speechResult(b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION));stopRecognizer();}

            public void onPartialResults(Bundle b){ArrayList<String> words=b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);if(words!=null)for(String w:words)if(w!=null&&!w.trim().isEmpty()&&!partials.contains(w))partials.add(w);}public void onEvent(int event,Bundle b){}

        });

        Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE,language.equals("en")?"en-US":"id-ID");intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true);intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,true);intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,5);
        // Children pause mid-word: allow a longer silence window, and bias towards the target word on Android 13+.
        intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS,1800L);intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS,1500L);
        if(Build.VERSION.SDK_INT>=33&&target!=null&&!target.trim().isEmpty()){ArrayList<String> bias=new ArrayList<>();bias.add(target);intent.putStringArrayListExtra(RecognizerIntent.EXTRA_BIASING_STRINGS,bias);}

        try{recognizer.startListening(intent);}catch(Exception e){stopRecognizer();speechEvent("unavailable",null);}

    }

    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){super.onRequestPermissionsResult(code,permissions,results);if(code==40){if(results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED)listenLocal(pendingLanguage,pendingTarget);else speechEvent("denied",null);}}

    private void audioEvent(String id,String status){js("window.wophNativeAudioEvent&&window.wophNativeAudioEvent("+JSONObject.quote(id)+","+JSONObject.quote(status)+")");}

    private void speakLocal(String text,String language,String id){

        if(!ttsInitialized){pendingAudioText=text;pendingAudioLanguage=language;pendingAudioId=id;return;}

        if(!ttsReady||tts==null){audioEvent(id,"error");return;}

        Locale locale="en".equals(language)?Locale.US:Locale.forLanguageTag("id-ID");Voice best=null;

        if(tts.getVoices()!=null)for(Voice v:tts.getVoices())if(!v.isNetworkConnectionRequired()&&v.getLocale().getLanguage().equals(locale.getLanguage())){if(best==null||v.getLocale().equals(locale))best=v;}

        if(best==null||tts.setVoice(best)==TextToSpeech.ERROR){audioEvent(id,"error");return;}

        tts.setSpeechRate(.85f);tts.setPitch(1.06f);

        if(tts.speak(text,TextToSpeech.QUEUE_FLUSH,null,id)==TextToSpeech.ERROR)audioEvent(id,"error");

    }

    public class NativeBridge {

        @JavascriptInterface public void listen(String language){runOnUiThread(()->listenLocal(language,null));}
        @JavascriptInterface public void listen(String language,String target){runOnUiThread(()->listenLocal(language,target));}

        @JavascriptInterface public void stopListening(){runOnUiThread(()->stopRecognizer());}

        @JavascriptInterface public boolean isClosedTesting(){return BuildConfig.CLOSED_TESTING;}

        @JavascriptInterface public void stopAudio(){runOnUiThread(()->{pendingAudioText=null;if(tts!=null)tts.stop();});}

        @JavascriptInterface public void speak(String text,String language){runOnUiThread(()->speakLocal(text,language,"legacy"));}

        @JavascriptInterface public void speakWithId(String text,String language,String id){runOnUiThread(()->speakLocal(text,language,id));}

        @JavascriptInterface public void purchase(String productId,String obfuscatedAccountId){runOnUiThread(()->{if(billing!=null)billing.purchase(productId,obfuscatedAccountId);else billingDisabled();});}

        @JavascriptInterface public void subscriptionCatalog(String productId){runOnUiThread(()->{if(billing!=null)billing.catalog(productId);else billingDisabled();});}

        @JavascriptInterface public void purchasePlan(String productId,String basePlanId,String offerToken,String accountHash){runOnUiThread(()->{if(billing!=null)billing.purchasePlan(productId,basePlanId,offerToken,accountHash);else billingDisabled();});}

        @JavascriptInterface public void restorePurchases(){runOnUiThread(()->{if(billing!=null)billing.restore();else billingDisabled();});}

        @JavascriptInterface public void acknowledgePurchase(String token){runOnUiThread(()->{if(billing!=null)billing.acknowledge(token);});}

        @JavascriptInterface public void manageSubscription(){runOnUiThread(()->{if(!BuildConfig.BILLING_ENABLED)return;try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://play.google.com/store/account/subscriptions")));}catch(Exception ignored){}});}

    }

    @Override protected void onSaveInstanceState(Bundle b){web.saveState(b);super.onSaveInstanceState(b);}

    @Override protected void onPause(){super.onPause();stopRecognizer();if(tts!=null)tts.stop();web.onPause();}

    @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}

    @Override protected void onDestroy(){stopRecognizer();if(tts!=null)tts.shutdown();if(billing!=null)billing.close();web.removeJavascriptInterface("AndroidWoph");web.destroy();web=null;super.onDestroy();}

    @Override public void onBackPressed(){js("(()=>{const b=document.querySelector('[data-action=\"leave-game\"]')||document.querySelector('[data-action=\"home\"]');if(b)b.click();})()");}

}

