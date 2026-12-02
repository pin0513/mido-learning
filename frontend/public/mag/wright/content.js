/* 第 1 篇：萊特兄弟（正式草稿）
   每一句事實的出處見 FACTCHECK.md；src 數字對應下方 sources。
   原則：不編對話、不編心情；推測一律放在 {t:'guess'} 區塊並標「推測」。 */
window.MAG_CONTENT = {
  lexicon: {
    airplane:{zh:`飛機`,en:`airplane`,ipa:`/ˈɛrpleɪn/`,pos:`名詞 noun`,note:`有機翼和引擎、能在空中飛的機器。也可以簡稱 plane。`},
    brothers:{zh:`兄弟`,en:`brothers`,ipa:`/ˈbrʌðərz/`,pos:`名詞 noun`,note:`brother 的複數。哥哥和弟弟合稱兄弟。`},
    sister:{zh:`姊妹（這裡是妹妹）`,en:`sister`,ipa:`/ˈsɪstər/`,pos:`名詞 noun`,note:`姊姊或妹妹。younger sister 就是妹妹。`},
    bicycle:{zh:`腳踏車`,en:`bicycle`,ipa:`/ˈbaɪsɪkəl/`,pos:`名詞 noun`,note:`口語常說 bike。萊特兄弟靠修理和製造腳踏車賺錢。`},
    engine:{zh:`引擎`,en:`engine`,ipa:`/ˈɛndʒɪn/`,pos:`名詞 noun`,note:`燒燃料、讓機器動起來的裝置。`},
    seconds:{zh:`秒`,en:`seconds`,ipa:`/ˈsɛkəndz/`,pos:`名詞 noun`,note:`second 的複數。12 seconds 就是 12 秒。`},
    lift:{zh:`升力`,en:`lift`,ipa:`/lɪft/`,pos:`名詞 noun`,note:`空氣流過機翼時，把飛機往上推的力。`},
    weight:{zh:`重力（重量）`,en:`weight`,ipa:`/weɪt/`,pos:`名詞 noun`,note:`地球把東西往下拉的力。飛機越重，需要的升力越大。`},
    thrust:{zh:`推力`,en:`thrust`,ipa:`/θrʌst/`,pos:`名詞 noun`,note:`把飛機往前推的力，來自螺旋槳或噴射引擎。`},
    drag:{zh:`阻力`,en:`drag`,ipa:`/dræɡ/`,pos:`名詞 noun`,note:`空氣擋住飛機、把它往後拉的力。drag 也有「拖」的意思。`},
    wing:{zh:`機翼`,en:`wing`,ipa:`/wɪŋ/`,pos:`名詞 noun`,note:`飛機或鳥的翅膀。複數是 wings。`},
    propeller:{zh:`螺旋槳`,en:`propeller`,ipa:`/prəˈpɛlər/`,pos:`名詞 noun`,note:`會旋轉的槳葉，把空氣往後推，讓飛機往前走。`},
    balance:{zh:`平衡`,en:`balance`,ipa:`/ˈbæləns/`,pos:`名詞 noun`,note:`不偏不倒、保持穩定。也可以當動詞：to balance。`},
    warp:{zh:`扭曲`,en:`warping`,ipa:`/ˈwɔrpɪŋ/`,pos:`名詞 noun`,note:`wing warping 是「翼端扭曲」：把機翼兩端往相反方向扭，讓飛機傾斜。`},
    glider:{zh:`滑翔機`,en:`glider`,ipa:`/ˈɡlaɪdər/`,pos:`名詞 noun`,note:`沒有引擎、靠風和高度在空中滑行的飛行器。`},
    experiment:{zh:`實驗`,en:`experiment`,ipa:`/ɪkˈspɛrɪmənt/`,pos:`名詞 noun`,note:`為了找出答案而設計的測試。`},
    data:{zh:`資料（數據）`,en:`data`,ipa:`/ˈdeɪtə/`,pos:`名詞 noun`,note:`量出來或記下來的數字和事實。`},
    tunnel:{zh:`風洞`,en:`wind tunnel`,ipa:`/ˈwɪnd ˌtʌnəl/`,pos:`名詞 noun`,note:`讓風穩定吹過模型、方便測量的箱子或通道。`},
    measure:{zh:`測量`,en:`measure`,ipa:`/ˈmɛʒər/`,pos:`動詞 verb`,note:`用工具量出大小、長短或力量。`},
    rudder:{zh:`方向舵`,en:`rudder`,ipa:`/ˈrʌdər/`,pos:`名詞 noun`,note:`裝在飛機尾巴、可以左右轉的板子，控制機頭往左或往右。`},
    elevator:{zh:`升降舵`,en:`elevator`,ipa:`/ˈɛləˌveɪtər/`,pos:`名詞 noun`,note:`控制機頭抬起或壓低的板子。萊特飛行者號的升降舵裝在最前面。elevator 也是「電梯」。`},
    variable:{zh:`變數`,en:`variable`,ipa:`/ˈvɛriəbəl/`,pos:`名詞 noun`,note:`實驗裡會改變的條件。一次只改一個，才知道是誰造成差別。`},
    evidence:{zh:`證據`,en:`evidence`,ipa:`/ˈɛvɪdəns/`,pos:`名詞 noun`,note:`能證明一件事是真的東西，例如照片、紀錄、數據。`},
    fail:{zh:`失敗`,en:`fail`,ipa:`/feɪl/`,pos:`動詞 verb`,note:`沒有成功。名詞是 failure。`}
  },

  /* 出處：數字即頁面上的 [n] */
  sources: [
    {n:1, t:`Smithsonian National Air and Space Museum（NASM），1903 Wright Flyer 館藏頁`, u:`https://airandspace.si.edu/collection-objects/1903-wright-flyer/nasm_A19610048000`},
    {n:2, t:`Orville Wright, “How We Made the First Flight,” Flying, 1913 年 12 月（FAA 教育資源重印本）`, u:`https://www.faa.gov/sites/faa.gov/files/education/educators/curriculum/k12/K-12_How_We_Made_the_First_Flight_Orville_Wright.pdf`},
    {n:3, t:`Wilbur Wright, “Some Aeronautical Experiments,” 1901 年 9 月 18 日西部工程師學會演講（全文）`, u:`https://invention.psychology.msstate.edu/i/Wrights/library/Aeronautical.html`},
    {n:4, t:`Wilbur Wright 致史密森尼學會信，1899 年 5 月 30 日（史密森尼學會檔案館原件之逐字轉錄）`, u:`https://en.wikisource.org/wiki/Wilbur_Wright_letter_(May_30,_1899)`},
    {n:5, t:`NASA Glenn Research Center, Beginner’s Guide to Aeronautics：Four Forces on an Airplane`, u:`https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/four-forces-on-an-airplane/`},
    {n:6, t:`NASA Glenn Research Center：Wright Brothers Aircraft`, u:`https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/wright-brothers-aircraft/`},
    {n:7, t:`NASA Glenn Research Center：1901 Wind Tunnel Tests`, u:`https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/1901-wind-tunnel-tests/`},
    {n:8, t:`NASM，Researching the Wright Way`, u:`https://airandspace.si.edu/explore/stories/researching-wright-way`},
    {n:9, t:`Smithsonian Education，Wing Warping（萊特兄弟教學資源）`, u:`https://www.smithsonianeducation.org/educators/lesson_plans/wright/wing_warping.html`},
    {n:10, t:`美國國家公園管理局（NPS），The Road to the First Flight`, u:`https://www.nps.gov/articles/roadtofirstflight.htm`},
    {n:11, t:`NASM，Katharine Wright: The Wright Sister`, u:`https://airandspace.si.edu/stories/editorial/katharine-wright-wright-sister`},
    {n:12, t:`NASM，Langley Aerodrome A 館藏頁`, u:`https://airandspace.si.edu/collection-objects/langley-aerodrome/nasm_A19180001000`},
    {n:13, t:`NASM 影像說明：Alberto Santos-Dumont 與 14-bis`, u:`https://airandspace.si.edu/multimedia-gallery/image/4492hjpg`},
    {n:14, t:`美國國會圖書館（Library of Congress），Wilbur and Orville Wright Papers（萊特兄弟手稿典藏）`, u:`https://www.loc.gov/collections/wilbur-and-orville-wright-papers/`},
    {n:15, t:`NPS，Wright Brothers National Memorial（萊特兄弟國家紀念地）`, u:`https://www.nps.gov/wrbr/`}
  ],

  level: {
  /* ───────────── 入門版 ───────────── */
  beg: {
    label:`入門版`,
    keys:[`airplane`,`brothers`,`sister`,`lift`,`weight`,`thrust`,`drag`,`wing`,`balance`,`glider`,`experiment`,`tunnel`,`engine`,`fail`],
    sections:[
      {title:{zh:`12 秒的早晨`,en:`Twelve Seconds One Morning`}, src:[1,2], blocks:[
        {t:`p`, zh:`1903 年 12 月 17 日早上，美國北卡羅來納州的海邊，風很大、很冷。`,
                en:`On the morning of December 17, 1903, it was cold and very windy by the sea in North Carolina, USA.`},
        {t:`p`, zh:`奧維爾趴在一架用木頭和布做成的<w k="airplane">飛機</w>上。飛機往前衝，然後飛起來了！它在空中飛了 12 <w k="seconds">秒</w>，大約飛了 36 公尺。`,
                en:`Orville lay on an <w k="airplane">airplane</w> made of wood and cloth. It moved forward, and then it flew! It stayed in the air for 12 <w k="seconds">seconds</w> and went about 36 meters.`},
        {t:`p`, zh:`這是第一次有人駕駛裝了<w k="engine">引擎</w>的飛機，靠飛機自己的力量飛上天，而且能控制它。`,
                en:`It was the first time a person flew an airplane with an <w k="engine">engine</w> that lifted itself into the air by its own power, and could be controlled.`}
      ]},
      {title:{zh:`兩個愛問「為什麼」的兄弟`,en:`Two Brothers Who Asked “Why?”`}, src:[1,4,11], blocks:[
        {t:`p`, zh:`哥哥威爾伯和弟弟奧維爾是一對<w k="brothers">兄弟</w>，在俄亥俄州代頓市開了一間<w k="bicycle">腳踏車</w>店。`,
                en:`Wilbur, the older brother, and Orville, the younger one, were <w k="brothers">brothers</w>. They ran a <w k="bicycle">bicycle</w> shop in Dayton, Ohio.`},
        {t:`p`, zh:`1899 年，威爾伯寫信給華盛頓的史密森尼學會，請他們寄來和飛行有關的文章。信裡有一句話：`,
                en:`In 1899, Wilbur wrote a letter to the Smithsonian Institution in Washington. He asked for papers about flying. In the letter he wrote:`},
        {t:`quote`, src:4,
          zh:`「我希望先學會所有已經知道的知識，然後，如果可以的話，再貢獻我的一點點力量，幫助將來終究會成功的人。」`,
          en:`“I wish to avail myself of all that is already known and then if possible add my mite to help on the future workers who will attain final success.”`,
          plain:{zh:`簡單說：先把別人知道的學會，再加上自己的一點點。`,en:`In simple words: first learn what others know, then add a little of your own.`},
          who:{zh:`威爾伯・萊特，1899 年寫給史密森尼學會的信`,en:`Wilbur Wright, letter to the Smithsonian, 1899`}},
        {t:`p`, zh:`他們的<w k="sister">妹妹</w>凱瑟琳是老師。哥哥們開店、做飛行實驗的那些年，家裡大多是她在打理。`,
                en:`Their younger <w k="sister">sister</w>, Katharine, was a teacher. In the years when her brothers ran the shop and did flying experiments, she took care of the home.`}
      ]},
      {title:{zh:`飛上天，要和四種力過招`,en:`Four Forces in the Air`}, src:[1,5,6], blocks:[
        {t:`p`, zh:`飛機在空中，同時受到四種力：<w k="lift">升力</w>往上推，<w k="weight">重力</w>往下拉，<w k="thrust">推力</w>往前推，<w k="drag">阻力</w>往後拉。`,
                en:`An airplane in the air feels four forces at once. <w k="lift">Lift</w> pushes up. <w k="weight">Weight</w> pulls down. <w k="thrust">Thrust</w> pushes forward. <w k="drag">Drag</w> pulls back.`},
        {t:`p`, zh:`萊特兄弟的飛機，升力來自上下兩層<w k="wing">機翼</w>，推力來自機翼後面的兩支<w k="propeller">螺旋槳</w>。`,
                en:`On the Wright brothers’ airplane, lift came from two layers of <w k="wing">wings</w>. Thrust came from two <w k="propeller">propellers</w> behind the wings.`},
        {t:`fig`, id:`forces`}
      ]},
      {title:{zh:`最難的是：保持平衡`,en:`The Hardest Part: Balance`}, src:[3,6,9], blocks:[
        {t:`p`, zh:`那時候，很多人造的飛行機器常常翻倒。威爾伯認為，最難的問題是飛起來以後，怎麼保持<w k="balance">平衡</w>、控制方向。`,
                en:`Back then, many flying machines tipped over. Wilbur thought the hardest problem was how to keep <w k="balance">balance</w> and steer after you were in the air.`},
        {t:`p`, zh:`他仔細看鳥飛。有一天在店裡，他手上拿著一個裝腳踏車內胎的長紙盒，輕輕一扭，紙盒兩端就往相反的方向轉。他想到：機翼也可以這樣扭！`,
                en:`He watched birds closely. One day at the shop, he was holding a long box for a bicycle inner tube. When he twisted it, the two ends turned opposite ways. He had an idea: wings could twist like this, too!`},
        {t:`p`, zh:`這個方法叫做「翼端<w k="warp">扭曲</w>」。把機翼一端扭向一邊、另一端扭向另一邊，兩邊的升力就不一樣，飛機就會往一邊傾斜，像鳥一樣轉彎。`,
                en:`This idea is called wing <w k="warp">warping</w>. When one end of the wing twists one way and the other end twists the other way, the two sides get different lift. The airplane leans to one side and turns, like a bird.`},
        {t:`fig`, id:`axes`}
      ]},
      {title:{zh:`1901 年：不成功的夏天`,en:`1901: A Summer That Didn’t Work`}, src:[3,6,10], blocks:[
        {t:`p`, zh:`1901 年夏天，他們帶著新的<w k="glider">滑翔機</w>回到北卡羅來納州的沙丘。可是它的升力只有他們算出來的大約三分之一，還常常不聽話，一頭栽進沙裡。`,
                en:`In the summer of 1901, they took a new <w k="glider">glider</w> back to the sand hills of North Carolina. But it made only about one third of the lift they had worked out. It was hard to control and often crashed into the sand.`},
        {t:`p`, zh:`他們非常洩氣，甚至想過要放棄。威爾伯說，人類要學會飛，恐怕還要等好多年。`,
                en:`They felt very discouraged and even thought about giving up. Wilbur said it might be many years before people learned to fly.`},
        {t:`p`, zh:`那年 9 月，威爾伯到芝加哥演講，介紹他的是飛行前輩夏努特。威爾伯在演講裡說：`,
                en:`That September, Wilbur gave a talk in Chicago. He was introduced by Octave Chanute, an older expert on flying. In his talk, Wilbur said:`},
        {t:`quote`, src:3,
          zh:`「如果你想要絕對的安全，那就坐在籬笆上看鳥飛吧；但如果你真的想學會，就必須親自坐上機器，透過實際嘗試，摸清楚它的脾氣。」`,
          en:`“If you are looking for perfect safety, you will do well to sit on a fence and watch the birds; but if you really wish to learn, you must mount a machine and become acquainted with its tricks by actual trial.”`,
          plain:{zh:`簡單說：只用看的學不會，要自己動手試。`,en:`In simple words: you can’t learn just by watching. You have to try.`},
          who:{zh:`威爾伯・萊特，1901 年演講〈一些航空實驗〉`,en:`Wilbur Wright, “Some Aeronautical Experiments,” 1901`}},
        {t:`guess`, zh:`我們不知道他們每天的心情。但他們後來沒有放棄，所以我們猜，整理想法、說給別人聽，可能幫助他們重新振作。`,
                    en:`We don’t know how they felt each day. But they did not give up, so we guess that sorting out their ideas and sharing them may have helped them keep going.`}
      ]},
      {title:{zh:`書上的數字錯了嗎？自己量！`,en:`Was the Book Wrong? Measure It Yourself!`}, src:[7,8], blocks:[
        {t:`p`, zh:`他們開始懷疑：是不是前人留下來的<w k="data">資料</w>有錯？他們決定自己做<w k="experiment">實驗</w>。`,
                en:`They began to wonder: were the numbers left by earlier inventors wrong? They decided to do their own <w k="experiment">experiments</w>.`},
        {t:`p`, zh:`他們用木箱和風扇做了一座<w k="tunnel">風洞</w>，把大約 200 種小小的機翼模型放進去吹風，<w k="measure">測量</w>每一種的升力有多大。`,
                en:`They built a <w k="tunnel">wind tunnel</w> with a wooden box and a fan. They tested about 200 tiny model wings in the wind and <w k="measure">measured</w> the lift of each one.`},
        {t:`p`, zh:`結果發現，大家用了一百多年的一個數字太大了。他們用自己量出來的新數字，重新設計滑翔機。`,
                en:`They found that a number people had used for more than a hundred years was too big. With their own new numbers, they designed a new glider.`},
        {t:`fig`, id:`loop`}
      ]},
      {title:{zh:`再試一次：1902 到 1903`,en:`Try Again: 1902 to 1903`}, src:[1,2,6], blocks:[
        {t:`p`, zh:`1902 年的新滑翔機飛得好多了。他們還在尾巴加上會轉動的<w k="rudder">方向舵</w>，轉彎變得更穩。`,
                en:`The new glider of 1902 flew much better. They also added a <w k="rudder">rudder</w> on the tail that could turn, so turning became steadier.`},
        {t:`p`, zh:`接著，他們和店裡的技師查理・泰勒一起做了一具輕巧的引擎，還自己設計了螺旋槳。`,
                en:`Next, they built a light engine with Charlie Taylor, a mechanic at their shop. They also designed their own propellers.`},
        {t:`p`, zh:`12 月 14 日，兄弟倆丟硬幣決定誰先飛，威爾伯贏了。可是飛機只飛了 3 秒多就落地，還摔壞了一點。這是一次<w k="fail">失敗</w>的試飛。`,
                en:`On December 14, the brothers tossed a coin to see who would fly first. Wilbur won. But the airplane came down after about 3 seconds, and a few parts broke. The test flight had <w k="fail">failed</w>.`},
        {t:`p`, zh:`奧維爾後來寫道，整體來說他們還是「很滿意」，因為這次證明了起飛的方法是安全的。`,
                en:`Orville later wrote that, on the whole, they were “much pleased,” because the test showed that their way of taking off was safe.`},
        {t:`p`, zh:`修好飛機後，12 月 17 日輪到奧維爾，就是故事開頭的那 12 秒。那天他們一共飛了四次，最久的一次由威爾伯駕駛，飛了 59 秒。`,
                en:`After fixing the airplane, it was Orville’s turn on December 17. That was the 12 seconds at the start of our story. They flew four times that day. The longest flight, with Wilbur as pilot, lasted 59 seconds.`},
        {t:`facts`, items:[
          {v:`12 秒`, ve:`12 s`, k:{zh:`第 1 次・奧維爾`,en:`Flight 1 · Orville`}},
          {v:`59 秒`, ve:`59 s`, k:{zh:`第 4 次・威爾伯`,en:`Flight 4 · Wilbur`}},
          {v:`5 人`, ve:`5`, k:{zh:`在場看見的當地人`,en:`local people watching`}}
        ]}
      ]},
      {title:{zh:`到底誰是第一個？`,en:`Who Was First?`}, src:[1,2,12,13], blocks:[
        {t:`p`, zh:`有人問：真的是萊特兄弟最先飛上天嗎？不同的人、不同的國家，有不同的說法。`,
                en:`Some people ask: were the Wright brothers really the first to fly? Different people and countries give different answers.`},
        {t:`p`, zh:`例如 1906 年，巴西人桑托斯-杜蒙在法國巴黎公開飛行，很多人親眼看見。`,
                en:`For example, in 1906, Alberto Santos-Dumont from Brazil made a public flight in Paris, France, and many people saw it.`},
        {t:`p`, zh:`萊特兄弟 1903 年飛的時候，旁邊只有五位當地人，但他們留下了照片、筆記和<w k="evidence">證據</w>。今天，那架真正的飛機就放在美國華盛頓的國家航空太空博物館。`,
                en:`When the Wright brothers flew in 1903, only five local people were there. But the brothers kept a photo, notes, and other <w k="evidence">evidence</w>. Today the real airplane is in the National Air and Space Museum in Washington, D.C.`}
      ]}
    ],
    think:[
      {zh:`你有沒有哪件事，是試了好多次才學會的？那時候是什麼讓你繼續試？`,en:`Is there something you learned only after many tries? What kept you trying?`},
      {zh:`如果書上寫的，跟你自己看到的不一樣，你會怎麼辦？`,en:`If a book says one thing but you see something different, what would you do?`},
      {zh:`兄弟一起做事，有什麼好處？吵架的時候，可以怎麼辦？`,en:`What is good about brothers working together? What can you do when you disagree?`},
      {zh:`凱瑟琳在家裡幫了很多忙。你身邊有誰在背後默默幫你？`,en:`Katharine helped a lot at home. Who helps you quietly behind the scenes?`}
    ]
  },

  /* ───────────── 進階版 ───────────── */
  adv: {
    label:`進階版`,
    keys:[`lift`,`weight`,`thrust`,`drag`,`propeller`,`balance`,`warp`,`elevator`,`rudder`,`glider`,`data`,`tunnel`,`variable`,`evidence`],
    sections:[
      {title:{zh:`12 秒，世界從此不同`,en:`Twelve Seconds That Changed the World`}, src:[1,2], blocks:[
        {t:`p`, zh:`1903 年 12 月 17 日上午 10 點 35 分，北卡羅來納州小鷹鎮（Kitty Hawk）附近的沙地上，風速大約每小時 27 英里（約 43 公里）。奧維爾・萊特趴在下層機翼上，駕駛「萊特飛行者號」沿著木頭軌道滑行，然後離開地面。這次飛行持續 12 秒，前進約 36 公尺。`,
                en:`At 10:35 a.m. on December 17, 1903, on the sand near Kitty Hawk, North Carolina, the wind was blowing at about 27 miles per hour. Orville Wright lay on the lower wing of the Wright Flyer, ran it along a wooden track, and left the ground. The flight lasted 12 seconds and covered about 120 feet (36 meters).`},
        {t:`p`, zh:`十年後，奧維爾寫下那一刻的意義：`,
                en:`Ten years later, Orville wrote about what that moment meant:`},
        {t:`quote`, src:2,
          zh:`「這次飛行只有 12 秒，但它仍然是世界史上第一次：一架載著人的機器，靠自己的動力升上天空、完全飛起來，向前航行而沒有減速，最後降落在和起飛點一樣高的地方。」`,
          en:`“This flight lasted only 12 seconds, but it was nevertheless the first in the history of the world in which a machine carrying a man had raised itself by its own power into the air in full flight, had sailed forward without reduction of speed and had finally landed at a point as high as that from which it started.”`,
          who:{zh:`奧維爾・萊特，〈我們如何完成第一次飛行〉，1913 年`,en:`Orville Wright, “How We Made the First Flight,” 1913`}},
        {t:`p`, zh:`注意他列的條件：載人、靠自己的動力、持續前進、降落點不比起點低。這些條件說明了：這不是被風吹起來，也不是從高處滑下來。`,
                en:`Notice his conditions: carrying a person, using its own power, moving forward steadily, and landing no lower than the start. They show this was not just being blown up by wind or gliding down from a height.`}
      ]},
      {title:{zh:`先學會別人已經知道的事`,en:`First, Learn What Others Already Know`}, src:[1,4,11], blocks:[
        {t:`p`, zh:`1878 年，父親送給兄弟倆一個用橡皮筋驅動的玩具直升機，他們玩了很久，還自己做了更大的。1896 年，德國滑翔先驅李林塔爾墜機身亡，這個新聞讓兄弟倆開始認真研究飛行。`,
                en:`In 1878, their father gave the boys a toy helicopter powered by rubber bands. They played with it a lot and built bigger copies. In 1896, the German glider pioneer Otto Lilienthal died in a crash. That news made the brothers begin to study flight seriously.`},
        {t:`p`, zh:`1899 年 5 月 30 日，在代頓經營腳踏車店的威爾伯寫信給史密森尼學會，請對方寄來航空方面的資料：`,
                en:`On May 30, 1899, Wilbur, who ran a bicycle shop in Dayton, wrote to the Smithsonian Institution to ask for papers on flight:`},
        {t:`quote`, src:4,
          zh:`「我是個熱衷者，但不是那種對飛行器該怎麼造，抱著一套偏執理論的怪人。我希望先充分利用所有已知的知識，然後如果可能，再貢獻我微小的一份力量，幫助將來終將成功的人。」`,
          en:`“I am an enthusiast, but not a crank in the sense that I have some pet theories as to the proper construction of a flying machine. I wish to avail myself of all that is already known and then if possible add my mite to help on the future workers who will attain final success.”`,
          who:{zh:`威爾伯・萊特，1899 年 5 月 30 日致史密森尼學會`,en:`Wilbur Wright to the Smithsonian, May 30, 1899`}},
        {t:`p`, zh:`妹妹凱瑟琳 15 歲時母親過世，從此擔起照顧家人的責任；1898 年大學畢業後當高中老師。哥哥們開店、做實驗的那些年，家務由她打理。1908 年奧維爾試飛受重傷，她去照顧他，之後沒再教書，改為處理兄弟倆的通信與對外事務。`,
                en:`Their sister Katharine began caring for the family at 15, after their mother died. She finished college in 1898 and became a high school teacher. While her brothers ran the shop and did experiments, she managed the household. In 1908, Orville was badly hurt in a test flight. She went to care for him, never returned to teaching, and handled the brothers’ letters and public matters instead.`}
      ]},
      {title:{zh:`四種力：一場拔河`,en:`The Four Forces: A Tug of War`}, src:[1,5,6], blocks:[
        {t:`p`, zh:`在空中飛的飛機同時受到四種力：<w k="lift">升力</w>、<w k="weight">重力</w>、<w k="thrust">推力</w>、<w k="drag">阻力</w>。四種力平衡時，飛機保持等速飛行；不平衡時，飛機會朝力量較大的方向加速，例如升力大過重力，就會往上升。`,
                en:`An airplane in flight feels four forces at once: <w k="lift">lift</w>, <w k="weight">weight</w>, <w k="thrust">thrust</w>, and <w k="drag">drag</w>. When the forces are balanced, the airplane keeps a steady speed. When they are not, it speeds up in the direction of the bigger force. For example, if lift is bigger than weight, it rises.`},
        {t:`p`, zh:`飛行者號的升力來自上下兩層機翼；推力來自機翼後方兩支反向旋轉的<w k="propeller">螺旋槳</w>，由一具 12 匹馬力的汽油引擎，透過類似腳踏車的鏈條帶動。`,
                en:`The Flyer got its lift from two layers of wings. Its thrust came from two <w k="propeller">propellers</w> behind the wings that spun in opposite directions. A 12-horsepower gasoline engine turned them with chains, much like bicycle chains.`},
        {t:`p`, zh:`他們有個關鍵想法：把螺旋槳看成「會旋轉的機翼」。機翼在前進時產生向上的升力；同樣的形狀旋轉起來，就能產生向前的推力。`,
                en:`They had a key idea: think of a propeller as a “rotating wing.” A wing moving forward makes lift upward. The same kind of shape, when it spins, makes thrust forward.`},
        {t:`fig`, id:`forces`}
      ]},
      {title:{zh:`平衡：控制三個方向`,en:`Balance: Control in Three Directions`}, src:[3,6,8,9], blocks:[
        {t:`p`, zh:`威爾伯在 1901 年的演講中，把造飛機的困難分成三類：機翼、動力，以及飛起來之後的<w k="balance">平衡</w>與操縱。他認為前兩項在某種程度上已經解決，至於第三項：`,
                en:`In his 1901 talk, Wilbur split the problems of building a flying machine into three groups: the wings, the power, and the <w k="balance">balancing</w> and steering once it is in the air. He believed the first two were already solved to some extent. About the third, he said:`},
        {t:`quote`, src:3,
          zh:`「當這一項被解決時，飛行器的時代就來臨了，因為其他所有困難都只是次要的。」`,
          en:`“When this one feature has been worked out, the age of flying machines will have arrived, for all other difficulties are of minor importance.”`,
          who:{zh:`威爾伯・萊特，1901 年演講〈一些航空實驗〉`,en:`Wilbur Wright, “Some Aeronautical Experiments,” 1901`}},
        {t:`p`, zh:`李林塔爾靠移動身體來平衡，萊特兄弟卻想讓機翼本身產生控制力。威爾伯觀察紅頭美洲鷲，在信裡寫道：牠把翼尖一邊往上、一邊往下扭，就「變成一具活的風車，立刻開始轉向」。有一天在店裡，他扭動一個裝腳踏車內胎的長紙盒，兩端往相反方向轉，於是想到「翼端<w k="warp">扭曲</w>」。`,
                en:`Lilienthal balanced by shifting his body. The Wrights wanted the wings themselves to do the work. Wilbur watched turkey vultures and wrote in a letter that when one wingtip twists up and the other down, the bird “becomes an animated windmill and instantly begins to turn.” One day at the shop, he twisted a long inner-tube box, saw the ends turn opposite ways, and thought of wing <w k="warp">warping</w>.`},
        {t:`p`, zh:`飛機可以繞三條軸轉動：抬頭低頭（俯仰）、左右傾斜（翻滾）、機頭左右轉（偏航）。飛行者號用最前方的<w k="elevator">升降舵</w>控制俯仰，用翼端扭曲控制翻滾，用尾部的<w k="rudder">方向舵</w>控制偏航；駕駛扭動臀部下的托架，就能同時扭曲機翼、轉動方向舵。`,
                en:`An airplane can turn around three axes: nose up or down (pitch), leaning left or right (roll), and nose turning left or right (yaw). The Flyer used an <w k="elevator">elevator</w> at the front for pitch, wing warping for roll, and a <w k="rudder">rudder</w> at the back for yaw. By moving a hip cradle, the pilot warped the wings and turned the rudder together.`},
        {t:`fig`, id:`axes`}
      ]},
      {title:{zh:`1901：差點放棄的夏天`,en:`1901: The Summer They Almost Quit`}, src:[3,6,10], blocks:[
        {t:`p`, zh:`1901 年夏天，他們在 Kill Devil Hills 沙丘試飛當時最大的<w k="glider">滑翔機</w>，翼展 22 英尺。然而升力只有依照李林塔爾資料預測的三分之一左右。滑翔機會猛然抬頭、失速；想轉彎時，機身有時反而往另一邊偏，打著轉栽進沙裡，他們戲稱這叫「挖井」。`,
                en:`In the summer of 1901, at the Kill Devil Hills dunes, they tested the largest <w k="glider">glider</w> anyone had tried to fly, with a 22-foot wingspan. But it made only about one third of the lift predicted from Lilienthal’s data. The glider pitched up wildly and stalled. When they tried to turn, it sometimes slipped the other way and spun into the sand. They called this “well-digging.”`},
        {t:`p`, zh:`奧維爾寫信給凱瑟琳時提到，滑翔機一再抬頭失速，這「正是李林塔爾遇難時陷入的那種處境」。`,
                en:`In a letter to Katharine, Orville said that the glider kept climbing into stalls, which was “precisely the fix Lilienthal got into when he was killed.”`},
        {t:`p`, zh:`飛行前輩夏努特來營地看過，說他們的成績已是當時最好的。但美國國家公園管理局指出，翼端扭曲出問題，又發現依據的資料是錯的，讓兄弟倆走到想放棄的地步。NASA 也記載，1901 年底威爾伯說，人類還要好幾年才能學會飛。`,
                en:`The flight expert Octave Chanute visited and told them their results were the best ever. Still, the National Park Service says that trouble with wing warping, and learning that they had relied on false data, brought the brothers to the point of quitting. NASA records that at the end of 1901, Wilbur remarked it would be years before humans would learn to fly.`},
        {t:`p`, zh:`常被引用的「一千年內，人類都飛不起來」，其實出自奧維爾多年後的回憶，不是當時的紀錄，所以本文不把它當作原話。`,
                en:`The famous line “Not within a thousand years would man ever fly” comes from Orville’s memory many years later, not from a record made at the time, so we do not treat it as exact words.`},
        {t:`p`, zh:`回到代頓後，同年 9 月 18 日，威爾伯在芝加哥的西部工程師學會演講，由會長夏努特親自介紹。他在演講中說：`,
                en:`Back home, on September 18 of the same year, Wilbur spoke to the Western Society of Engineers in Chicago. Its president, Chanute, introduced him. In the talk he said:`},
        {t:`quote`, src:3,
          zh:`「如果你想要絕對的安全，那就坐在籬笆上看鳥飛吧；但如果你真的想學會，就必須親自坐上機器，透過實際嘗試，摸清楚它的脾氣。」`,
          en:`“If you are looking for perfect safety, you will do well to sit on a fence and watch the birds; but if you really wish to learn, you must mount a machine and become acquainted with its tricks by actual trial.”`,
          who:{zh:`威爾伯・萊特，1901 年演講〈一些航空實驗〉`,en:`Wilbur Wright, “Some Aeronautical Experiments,” 1901`}},
        {t:`guess`, zh:`想放棄和上台演講，發生在同一個夏秋。把失敗整理成報告、講給一群工程師聽，也許幫助他們重新看清問題在哪裡。這是我們的推測，文獻裡沒有這樣寫。`,
                    en:`Wanting to quit and giving this talk happened in the same summer and fall. Turning their failures into a report and explaining them to engineers may have helped them see the problem more clearly. This is our guess. The records do not say so.`}
      ]},
      {title:{zh:`懷疑資料，用實驗檢驗`,en:`Doubt the Data, Test It by Experiment`}, src:[7,8], blocks:[
        {t:`p`, zh:`問題出在自己的設計，還是前人的<w k="data">資料</w>？他們先把一片小機翼和一塊平板裝在腳踏車前輪上，騎車在街上製造「風」。結果顯示，實際升力比李林塔爾資料預測的少。`,
                en:`Was the problem their design, or the old <w k="data">data</w>? First they mounted a small wing and a flat plate on a bicycle wheel and rode through the streets to make “wind.” The test showed less lift than Lilienthal’s data predicted.`},
        {t:`p`, zh:`騎車的條件很難控制，於是 1901 年秋天，他們做了一座<w k="tunnel">風洞</w>：一個方形木箱，風扇把空氣吹過箱子，箱裡有兩具他們自己設計的天平，一具量升力，一具量阻力。`,
                en:`Riding a bicycle was hard to control, so in the fall of 1901 they built a <w k="tunnel">wind tunnel</w>: a square wooden box with a fan pushing air through it. Inside were two balances of their own design, one to measure lift and one to measure drag.`},
        {t:`p`, zh:`他們先粗測了多達 200 種翼片形狀，再挑出幾十種做正式測試。每次只改變一個<w k="variable">變數</w>，例如只改翼面的彎度，其他條件都不動，這樣才知道差別是哪個改變造成的。`,
                en:`They first did quick tests on as many as 200 wing shapes, then chose a few dozen for careful testing. Each time they changed only one <w k="variable">variable</w>, such as how curved the wing was, and kept everything else the same. That way they knew which change made the difference.`},
        {t:`p`, zh:`他們也發現，從 1700 年代沿用至今、計算空氣壓力用的「斯米頓係數」0.005 太大，實測平均約 0.0033，現代研究證實相當準確。到 1901 年 12 月，他們已經擁有當時全世界最詳細的機翼資料。`,
                en:`They also found that Smeaton’s coefficient, a number for air pressure used since the 1700s, was too big at 0.005. Their tests gave about 0.0033, which modern researchers confirm. By December 1901, they had the most detailed wing data in the world.`},
        {t:`fig`, id:`loop`}
      ]},
      {title:{zh:`從滑翔機到飛行者號`,en:`From Glider to Flyer`}, src:[1,2,6,10], blocks:[
        {t:`p`, zh:`1902 年的滑翔機依新數據設計，翼展 32 英尺。他們加上可轉動的<w k="rudder">方向舵</w>，並和翼端扭曲連動，解決了轉彎時往反方向偏的問題。那年他們滑翔了七百到一千次，最遠一次 622.5 英尺、26 秒。`,
                en:`The 1902 glider used the new data and had a 32-foot wingspan. They added a movable <w k="rudder">rudder</w> linked to wing warping, which fixed the slipping in turns. That year they made 700 to 1,000 glides, the longest 622.5 feet in 26 seconds.`},
        {t:`p`, zh:`1903 年，他們找不到夠輕又夠力的引擎，就和店裡的技師查理・泰勒一起造了一具 12 匹馬力的汽油引擎。`,
                en:`In 1903, they could not find an engine that was light and strong enough, so they built a 12-horsepower gasoline engine with Charles Taylor, their shop mechanic.`},
        {t:`p`, zh:`12 月 14 日，丟硬幣由威爾伯先飛。飛機抬頭太高、失速落地，只飛了約 3.5 秒，還摔壞了一些零件。但奧維爾記錄，這次證明了起飛方法安全又實用：「整體來說，我們很滿意。」`,
                en:`On December 14, a coin toss let Wilbur go first. The airplane pointed up too steeply, stalled, and came down after about 3.5 seconds, breaking a few parts. But Orville wrote that it proved their launching method was safe and practical: “On the whole, we were much pleased.”`},
        {t:`p`, zh:`12 月 17 日輪到奧維爾。那天兄弟倆輪流飛了四次，最後一次威爾伯 59 秒飛了 852 英尺（約 260 公尺）。之後一陣強風把飛機吹翻，從此沒有再飛。第一次飛行的照片，是救生站隊員丹尼爾斯按下的快門。`,
                en:`On December 17, it was Orville’s turn. The brothers took turns and flew four times. On the last, Wilbur flew 852 feet (about 260 meters) in 59 seconds. Then a strong gust flipped the airplane over, and it never flew again. The photo of the first flight was taken by John T. Daniels, a lifesaving station crewman.`},
        {t:`facts`, items:[
          {v:`12 秒・36 公尺`, ve:`12 s · 120 ft`, k:{zh:`第 1 次・奧維爾`,en:`Flight 1 · Orville`}},
          {v:`59 秒・260 公尺`, ve:`59 s · 852 ft`, k:{zh:`第 4 次・威爾伯`,en:`Flight 4 · Wilbur`}},
          {v:`12 匹馬力`, ve:`12 hp`, k:{zh:`自製汽油引擎`,en:`home-built engine`}},
          {v:`12.3 公尺`, ve:`40 ft 4 in`, k:{zh:`翼展`,en:`wingspan`}}
        ]}
      ]},
      {title:{zh:`「第一」該怎麼算？`,en:`What Counts as “First”?`}, src:[1,12,13], blocks:[
        {t:`p`, zh:`「誰最先發明飛機」一直有不同說法。1906 年秋天，巴西的桑托斯-杜蒙駕駛 14-bis 在巴黎完成歐洲第一次公開飛行，許多人在場目睹。對很多人來說，公開、有人見證，就是最有力的<w k="evidence">證據</w>。`,
                en:`People have long argued about who invented the airplane. In the fall of 1906, Alberto Santos-Dumont of Brazil flew his 14-bis in Paris, making the first public flight in Europe, with many people watching. For many, a public flight with witnesses is the strongest <w k="evidence">evidence</w>.`},
        {t:`p`, zh:`在美國，史密森尼學會負責人蘭利造的「飛行器 A 號」，1903 年兩次起飛都失敗；1914 年大幅改裝後短暫飛起，史密森尼卻展示說它是第一架「能持續自由飛行」的飛機。奧維爾因此在 1928 年把飛行者號借給倫敦的博物館。直到 1942 年史密森尼更正說法，飛行者號才在 1948 年回到美國展出。`,
                en:`In the U.S., the Smithsonian’s leader, Samuel Langley, built the Aerodrome A. Both launches failed in 1903. After heavy changes it flew briefly in 1914, and the Smithsonian labeled it the first airplane “capable of sustained free flight.” So in 1928 Orville lent the Flyer to a museum in London. The Smithsonian corrected the record in 1942, and the Flyer came home in 1948.`},
        {t:`p`, zh:`判斷誰是「第一」，要先說清楚標準：有沒有載人？是不是靠自己的動力起飛？能不能控制？有沒有可信的證據？標準不同，答案也可能不同。`,
                en:`To decide who was “first,” we must first agree on the rules. Did it carry a person? Did it take off by its own power? Could it be controlled? Is there reliable evidence? Different rules can lead to different answers.`}
      ]}
    ],
    think:[
      {zh:`1901 年，他們懷疑的是前人的資料，而不只是自己。遇到結果和預期不同時，你怎麼判斷該懷疑自己，還是懷疑資料？可以用什麼方法檢查？`,en:`In 1901 they questioned the old data, not only themselves. When results don’t match what you expected, how do you decide whether to doubt yourself or the data? How could you check?`},
      {zh:`為什麼做實驗時，一次只能改一個變數？試著設計一個小實驗，例如紙飛機的翅膀大小會不會影響飛行距離。`,en:`Why should an experiment change only one variable at a time? Try designing a small experiment, for example: does wing size change how far a paper airplane flies?`},
      {zh:`威爾伯說，想學會就得「親自坐上機器」。冒險和安全之間，你會怎麼取得平衡？他們做了哪些事來降低危險？`,en:`Wilbur said you must “mount a machine” to learn. How would you balance risk and safety? What did the brothers do to lower the danger?`},
      {zh:`1903 年的飛行只有五位當地人看見。如果你是萊特兄弟，會怎麼讓全世界相信？照片、紀錄、數據，哪一樣最有說服力？`,en:`Only five local people saw the 1903 flights. If you were the Wright brothers, how would you make the world believe you? Which is most convincing: photos, records, or data?`},
      {zh:`李林塔爾、夏努特、泰勒、凱瑟琳都對這次成功有貢獻。一項成就的功勞，應該怎麼分享？`,en:`Lilienthal, Chanute, Taylor, and Katharine all helped make this success possible. How should credit for an achievement be shared?`}
    ]
  }
  },
  next:{
    1:{zh:`中文讀完了，再讀一次中英對照`},
    2:{zh:`對照讀完了，再讀一次全英文`},
    3:{zh:`全英文讀完了，去說說感覺`}
  }
};

/* 轉述來源說明：只找到轉述、沒能讀到最原始文件的引文與事實（文中不加記號，統一列在文末） */
window.MAG_CONTENT.secondary = [
  {where:{zh:`進階版第 2 段「先學會別人已經知道的事」（入門版也用到其中一句）`,en:`Advanced, section 2 “First, Learn What Others Already Know” (the beginner version uses one sentence)`},
   what:{zh:`威爾伯 1899 年 5 月 30 日寫給史密森尼學會的信`,en:`Wilbur’s letter to the Smithsonian Institution, May 30, 1899`},
   from:{zh:`讀的是 Wikisource 對史密森尼學會檔案館原件掃描的逐字轉錄（來源 4），不是掃描圖本身。`,en:`We read the Wikisource transcription of the Smithsonian Institution Archives scan (source 4), not the scan itself.`}},
  {where:{zh:`進階版第 4 段「平衡：控制三個方向」`,en:`Advanced, section 4 “Balance: Control in Three Directions”`},
   what:{zh:`威爾伯 1900 年寫給夏努特的信：紅頭美洲鷲「變成一具活的風車，立刻開始轉向」`,en:`Wilbur’s 1900 letter to Octave Chanute: the turkey vulture “becomes an animated windmill and instantly begins to turn”`},
   from:{zh:`出自史密森尼教育網站（來源 9）對這封信的引述。我們沒能讀到信的原件（國會圖書館萊特兄弟手稿，來源 14）。`,en:`Quoted from the Smithsonian Education page (source 9), which quotes the letter. We could not read the original letter in the Library of Congress Wright Papers (source 14).`}},
  {where:{zh:`進階版第 5 段「1901：差點放棄的夏天」`,en:`Advanced, section 5 “1901: The Summer They Almost Quit”`},
   what:{zh:`奧維爾寫給凱瑟琳的信：滑翔機一再失速，「正是李林塔爾遇難時陷入的那種處境」`,en:`Orville’s 1901 letter to Katharine: the glider kept stalling, “precisely the fix Lilienthal got into when he was killed”`},
   from:{zh:`出自美國國家公園管理局網頁（來源 10）對這封信的引述。我們沒能讀到信的原件（國會圖書館，來源 14）。`,en:`Quoted from a U.S. National Park Service page (source 10), which quotes the letter. We could not read the original letter at the Library of Congress (source 14).`}}
];
