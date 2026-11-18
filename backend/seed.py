"""Independent language curricula. Seed material requires educator/audio review."""
import string

ID_WORDS=['apel','bola','cicak','daun','es','foto','gigi','hidung','ikan','jagung','kaki','lampu','mata','nanas','obat','pisang','qari','roti','sapi','tangan','ular','vas','wortel','xilofon','yoyo','zebra']
EN_WORDS=['apple','ball','cat','dog','egg','fish','goat','hat','insect','jam','kite','leg','moon','nest','octopus','pig','queen','rabbit','sun','tap','umbrella','van','web','box','yellow','zebra']
ID_IPA=['a','b','tʃ','d','e','f','ɡ','h','i','dʒ','k','l','m','n','o','p','k','r','s','t','u','v','w','s','j','z']
EN_IPA=['æ','b','k','d','ɛ','f','ɡ','h','ɪ','dʒ','k','l','m','n','ɒ','p','kw','r','s','t','ʌ','v','w','ks','j','z']
# Centerline stroke guides use an explicit order. Uppercase used consistently in tracing.
STROKES={
'A':[[[45,165],[100,35],[155,165]],[[69,110],[131,110]]],
'B':[[[55,165],[55,35]],[[55,35],[112,35],[140,55],[140,78],[112,100],[55,100]],[[55,100],[118,100],[146,120],[146,144],[118,165],[55,165]]],
'C':[[[150,50],[123,35],[78,35],[50,65],[45,105],[58,145],[85,165],[125,165],[150,150]]],
'D':[[[55,165],[55,35]],[[55,35],[105,35],[142,62],[153,100],[142,140],[105,165],[55,165]]],
'E':[[[145,35],[55,35],[55,165],[145,165]],[[55,100],[130,100]]],
'F':[[[55,165],[55,35],[145,35]],[[55,100],[130,100]]],
'G':[[[150,55],[125,35],[80,35],[50,65],[45,105],[60,145],[90,165],[140,155],[150,125],[150,105],[110,105]]],
'H':[[[50,35],[50,165]],[[150,35],[150,165]],[[50,100],[150,100]]],
'I':[[[65,35],[135,35]],[[100,35],[100,165]],[[65,165],[135,165]]],
'J':[[[145,35],[145,130],[130,158],[100,168],[70,158],[55,135]]],
'K':[[[55,35],[55,165]],[[145,35],[55,105],[150,165]]],
'L':[[[55,35],[55,165],[150,165]]],
'M':[[[40,165],[40,35],[100,110],[160,35],[160,165]]],
'N':[[[50,165],[50,35],[150,165],[150,35]]],
'O':[[[100,35],[65,42],[45,75],[45,125],[65,158],[100,170],[135,158],[155,125],[155,75],[135,42],[100,35]]],
'P':[[[55,165],[55,35]],[[55,35],[120,35],[148,55],[148,82],[120,105],[55,105]]],
'Q':[[[100,35],[65,42],[45,75],[45,125],[65,158],[100,170],[135,158],[155,125],[155,75],[135,42],[100,35]],[[115,130],[165,175]]],
'R':[[[55,165],[55,35]],[[55,35],[120,35],[145,55],[145,83],[120,103],[55,103]],[[100,103],[150,165]]],
'S':[[[150,50],[125,35],[80,35],[55,53],[50,75],[70,95],[130,110],[150,130],[145,150],[120,165],[75,165],[50,150]]],
'T':[[[40,35],[160,35]],[[100,35],[100,165]]],
'U':[[[50,35],[50,125],[65,155],[100,168],[135,155],[150,125],[150,35]]],
'V':[[[45,35],[100,165],[155,35]]],
'W':[[[30,35],[60,165],[100,90],[140,165],[170,35]]],
'X':[[[45,35],[155,165]],[[155,35],[45,165]]],
'Y':[[[45,35],[100,100],[155,35]],[[100,100],[100,165]]],
'Z':[[[45,35],[155,35],[45,165],[155,165]]]}

def seed():
    worlds=[{'id':i,'name':{'id':a,'en':b},'character':c,'image':i} for i,a,b,c in [('home','Rumah','Home','wopi'),('farm','Peternakan','Farm','bipi'),('garden','Kebun','Garden','mimo'),('city','Kota','City','lumi')]]
    vocabulary=[];missions=[]
    for lang,words,ipa in [('id',ID_WORDS,ID_IPA),('en',EN_WORDS,EN_IPA)]:
        for n,(letter,word,sound) in enumerate(zip(string.ascii_uppercase,words,ipa)):
            farm={'cicak','ikan','sapi','ular','zebra','cat','dog','fish','goat','insect','octopus','pig','rabbit','nest','web'}
            garden={'apel','daun','es','jagung','nanas','pisang','wortel','apple','egg','jam','moon','sun','yellow'}
            city={'obat','qari','xilofon','queen','van'}
            world='farm' if word in farm else 'garden' if word in garden else 'city' if word in city else 'home';wid=f'{lang}-{letter.lower()}'
            note=''
            if lang=='id' and letter in 'QVX':note='Huruf serapan/nama khusus; contoh dan bunyi memerlukan peninjauan ahli.'
            if lang=='en' and letter=='X':note='The /ks/ target is at the end of box, not its initial sound.'
            vocabulary.append({'id':wid,'language':lang,'letter':letter,'word':word,'phoneme':sound,'letterName':(dict(zip(string.ascii_uppercase,['ay','bee','see','dee','ee','ef','jee','aitch','eye','jay','kay','el','em','en','oh','pee','cue','ar','ess','tee','you','vee','double-you','ex','why','zee']))[letter] if lang=='en' else dict(zip(string.ascii_uppercase,['a','be','ce','de','e','ef','ge','ha','i','je','ka','el','em','en','o','pe','ki','er','es','te','u','ve','we','eks','ye','zet']))[letter]),'image':f'/art/{wid}.svg','imageReview':'development-placeholder','audioWord':None,'audioPhoneme':None,'review':'needs-educator-review','note':note})
            guide=next(w['character'] for w in worlds if w['id']==world)
            missions.append({'id':wid,'world':world,'language':lang,'wordId':wid,'title':{'id':f'Bantu teman: {word}','en':f'Help a friend: {word}'},'goal':{'id':f'Buat tanda {letter}, antarkan {word}, lalu panggil temanmu.','en':f'Make the {letter} sign, deliver the {word}, then call your friend.'},'character':guide,'roles':{'guide':guide,'example':'bipi','practice':'mimo','celebrate':'lumi'},'activities':[{'engine':'trace','letter':letter,'strokes':STROKES[letter],'tolerance':22},{'engine':'match','target':wid,'choices':[wid,f'{lang}-{string.ascii_lowercase[(n+1)%26]}'],'tolerance':90},{'engine':'speak','target':wid,'maxAttempts':2}], 'reward':'flower' if n%3==0 else ('lamp' if n%3==1 else 'flag'),'access':'free' if n<4 else 'premium','prerequisite':None,'audioInstruction':None})
    extra={'id':[('home','ibu','Ibu'),('home','kursi','Kursi'),('farm','ayam','Ayam'),('farm','kuda','Kuda'),('garden','tomat','Tomat'),('garden','merah','Merah'),('city','bus','Bus'),('city','dokter','Dokter')],'en':[('home','mother','Mother'),('home','chair','Chair'),('farm','cow','Cow'),('farm','horse','Horse'),('garden','carrot','Carrot'),('garden','red','Red'),('city','bus','Bus'),('city','doctor','Doctor')]}
    for lang,rows in extra.items():
        for world,word,title in rows:
            wid=f'{lang}-{word}';guide=next(w['character'] for w in worlds if w['id']==world)
            vocabulary.append({'id':wid,'language':lang,'letter':word[0].upper(),'word':word,'phoneme':None,'letterName':None,'image':f'/art/{wid}.svg','imageReview':'development-placeholder','audioWord':None,'audioPhoneme':None,'review':'needs-educator-review','note':'Kosakata tematik; bukan target fonem.'})
            missions.append({'id':wid,'world':world,'language':lang,'wordId':wid,'title':{'id':f'Bantu teman: {word}','en':f'Help a friend: {word}'},'goal':{'id':f'Antarkan {word} untuk temanmu, lalu sebutkan namanya.','en':f'Bring the {word} to your friend, then say its name.'},'character':guide,'roles':{'guide':guide,'example':'bipi','practice':'mimo','celebrate':'lumi'},'activities':[{'engine':'match','target':wid,'choices':[wid,f'{lang}-a'],'tolerance':90},{'engine':'speak','target':wid,'maxAttempts':2}],'reward':'flower','access':'free','prerequisite':None,'audioInstruction':None})
    free_ids=[]
    for lang in ['id','en']:
        for world in worlds:
            chain=[m for m in missions[:52] if m['language']==lang and m['world']==world['id']]
            for i,m in enumerate(chain):
                m['prerequisite']=chain[i-1]['id'] if i else None
                if i==0:m['access']='free';free_ids.append(m['id'])
    return {'schema':1,'worlds':worlds,'words':vocabulary,'missions':missions,'rewards':[{'id':'flower','name':{'id':'Bunga','en':'Flower'}},{'id':'lamp','name':{'id':'Lampu','en':'Lamp'}},{'id':'flag','name':{'id':'Bendera','en':'Flag'}}],'config':{'freeMissionIds':free_ids,'priceLabel':None,'productId':None,'characterRoles':{'wopi':'guide','bipi':'example','mimo':'practice','lumi':'celebrate'},'contentReview':'development-only','idleHintSeconds':8}}
