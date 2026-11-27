/* Authored syllable chunks: written chunks are not Indonesian respellings of English. */
(function(root){
 const en=[
 ['hello','he|llo','hə|loʊ','wopi-professor-v1.webp'],['morning','mor|ning','mɔːɹ|nɪŋ','worlds/park-3d-v1.webp'],
 ['apple','ap|ple','æp|əl','apple'],['apples','ap|ples','æp|əlz','apple',2],['rabbit','rab|bit','ɹæb|ɪt','rabbit'],['rabbits','rab|bits','ɹæb|ɪts','rabbit',2],
 ['kitten','kit|ten','kɪt|ən','cat'],['kittens','kit|tens','kɪt|ənz','cat',2],['puppy','pup|py','pʌp|i','puppy'],['puppies','pup|pies','pʌp|iz','puppy',2],
 ['teddy','ted|dy','tɛd|i','teddy'],['teddies','ted|dies','tɛd|iz','teddy',2],['zebra','ze|bra','ziː|bɹə','zebra'],['zebras','ze|bras','ziː|bɹəz','zebra',2],
 ['tiger','ti|ger','taɪ|ɡɚ','tiger'],['tigers','ti|gers','taɪ|ɡɚz','tiger',2],['lemon','lem|on','lɛm|ən','lemon'],['lemons','lem|ons','lɛm|ənz','lemon',2],
 ['table','ta|ble','teɪ|bəl','table'],['tables','ta|bles','teɪ|bəlz','table',2],['helmet','hel|met','hɛl|mɪt','helmet'],['helmets','hel|mets','hɛl|mɪts','helmet',2],
 ['carrot','car|rot','kæɹ|ət','carrot'],['carrots','car|rots','kæɹ|əts','carrot',2],['lettuce','let|tuce','lɛt|ɪs','lettuce'],
 ['reading','read|ing','ɹiː|dɪŋ','book'],['writing','writ|ing','ɹaɪ|tɪŋ','category-icons/tracing-v1.png'],
 ['banana','ba|na|na','bə|næ|nə','banana'],['elephant','el|e|phant','ɛl|ə|fənt','elephant'],['butterfly','but|ter|fly','bʌ|tɚ|flaɪ','butterfly'],
 ['bananas','ba|na|nas','bə|næ|nəz','banana',2],['elephants','el|e|phants','ɛl|ə|fənts','elephant',2]
 ];
 const id=[
 ['halo','ha|lo','ha|lo','wopi-professor-v1.webp'],['pagi','pa|gi','pa|ɡi','worlds/park-3d-v1.webp'],['buku','bu|ku','bu|ku','book'],['meja','me|ja','me|dʒa','table'],
 ['topi','to|pi','to|pi','hat'],['roda','ro|da','ro|da','wheel'],['baju','ba|ju','ba|dʒu','shirt'],['bola','bo|la','bo|la','ball'],
 ['mobil','mo|bil','mo|bil','car'],['ikan','i|kan','i|kan','fish'],['kucing','ku|cing','ku|tʃɪŋ','cat'],['anjing','an|jing','an|dʒɪŋ','puppy'],
 ['apel','a|pel','a|pəl','apple'],['lemon','le|mon','le|mon','lemon'],['pisang','pi|sang','pi|saŋ','banana'],['gajah','ga|jah','ɡa|dʒah','elephant'],
 ['sayur','sa|yur','sa|jur','lettuce'],['wortel','wor|tel','wor|təl','carrot'],['bulan','bu|lan','bu|lan','moon'],['mata','ma|ta','ma|ta','eyes'],
 ['peta','pe|ta','pə|ta','map'],['awan','a|wan','a|wan','cloud'],['ular','u|lar','u|lar','snake'],['benih','be|nih','bə|nih','seed'],
 ['semut','se|mut','sə|mut','ant'],['zebra','ze|bra','zɛ|bra','zebra'],['ayam','a|yam','a|jam','hen'],
 ['kelinci','ke|lin|ci','kə|lin|tʃi','rabbit'],['boneka','bo|ne|ka','bo|ne|ka','teddy'],['selada','se|la|da','sə|la|da','lettuce'],
 ['harimau','ha|ri|mau','ha|ri|mau','tiger'],['membaca','mem|ba|ca','məm|ba|tʃa','book']
 ];
 const convert=rows=>rows.map(([word,chunks,phonemes,art,quantity=1])=>({word,parts:chunks.split('|'),phonemes:phonemes.split('|'),art:art.includes('/')||art.endsWith('.webp')?art:'words/'+art+'-3d-v2.webp',quantity,difficulty:chunks.split('|').length>2?'stretch':'core'}));
 const api={version:1,en:convert(en),id:convert(id)};
 root.WophSyllableContent=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
