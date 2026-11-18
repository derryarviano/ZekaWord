# Piper local installation —30October2026

Installed in .tools/piper-venv; model in .models/piper. Both excluded from Git. Runtime runs locally onCPU with noAPI key, cloudgeneration fee, or uploadedchilddata.

Versions: piper-tts1.8.0, onnxruntime1.20.1,numpy1.26.4. Default installation selectedONNX1.31.1 andNumPy2.5.4,which crashed duringONNXnativeimport withaccessviolation. Pinningolderversionsfixedimportandsynthesis. scripts/piper-requirements.txt recordsworkingconstraints.

English audition: en_US-ljspeech-high; modelcard https://huggingface.co/rhasspy/piper-voices/raw/main/en/en_US/ljspeech/high/MODEL_CARD describes public-domainLJSpeechdata,trainedfromscratch. Source https://keithito.com/LJ-Speech-Dataset/ . Keep source/modelcard alongside records. PiperengineGPL3-or-later is a local tool; noengine/modelbundledinWOPH atthisstage.

Indonesian candidate news_tts/medium has unclear datasetlicense link andstatesfinetunedfromLessac. Lessacdatasetlinkcontainsresearch-onlyterms. Not downloaded or approved forapprelease. English doesnotstandinforIndonesian. Additional Indonesianmodelrightsandfluentreviewrequired.

Run .tools/piper-venv/Scripts/python.exe scripts/audition-piper.py to generate3WAVsamplesunderartifacts/piper-audition. Theseareauditionassets,notinstalledruntimeaudio. NoAzureconfigurationorAPKwaschanged.

Aworkingengineisnotproofthatavoiceiswarm,fluentoraccurateforphonics. Listenonmobile,reviewpronunciationandphraseendingsbyfluentadult,reviewphonemesbyeducator. Appstillusesdevicefallbackuntilreviewedclipsarepublished.
