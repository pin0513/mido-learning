/* 第 3 篇：伊隆・馬斯克
   每一句事實的出處見 FACTCHECK.md；[n] 對應 sources。
   原則：不編對話、不編心情；推測放在 {t:'guess'} 並標「推測」；不評價政治立場、不寫八卦。 */
window.MAG_CONTENT = {
  lexicon: {
    gas:{zh:`汽油`,en:`gasoline`,ipa:`/ˈɡæsəliːn/`,pos:`名詞 noun`,note:`一般汽車燒的燃料。美國口語常簡稱 gas，gas station 就是加油站。`},
    electricity:{zh:`電`,en:`electricity`,ipa:`/ɪˌlɛkˈtrɪsəti/`,pos:`名詞 noun`,note:`讓電燈會亮、馬達會轉的能量。形容詞是 electric，electric car 就是電動車。`},
    charge:{zh:`充電`,en:`charge`,ipa:`/tʃɑːrdʒ/`,pos:`動詞 verb`,note:`把電存進電池裡。charge a phone 就是幫手機充電。`},
    battery:{zh:`電池`,en:`battery`,ipa:`/ˈbætəri/`,pos:`名詞 noun`,note:`可以把電存起來、需要時再放出來的東西。`},
    motor:{zh:`馬達`,en:`motor`,ipa:`/ˈmoʊtər/`,pos:`名詞 noun`,note:`用電讓東西轉動的機器。電動車用馬達轉動輪子。`},
    energy:{zh:`能量`,en:`energy`,ipa:`/ˈɛnərdʒi/`,pos:`名詞 noun`,note:`讓東西動起來、變熱或發光的「力氣」。`},
    waste:{zh:`浪費`,en:`waste`,ipa:`/weɪst/`,pos:`動詞 verb`,note:`用掉了卻沒有用在該用的地方。`},
    ion:{zh:`離子`,en:`ion`,ipa:`/ˈaɪɑːn/`,pos:`名詞 noun`,note:`帶電的小粒子。鋰離子電池裡，鋰離子在兩邊之間來回移動。`},
    company:{zh:`公司`,en:`company`,ipa:`/ˈkʌmpəni/`,pos:`名詞 noun`,note:`一群人一起工作、做產品或提供服務的組織。`},
    rocket:{zh:`火箭`,en:`rocket`,ipa:`/ˈrɑːkɪt/`,pos:`名詞 noun`,note:`噴出熱氣、把自己往上推的飛行器，可以飛到太空。`},
    launch:{zh:`發射`,en:`launch`,ipa:`/lɔːntʃ/`,pos:`名詞 noun`,note:`把火箭送上天。也可以當動詞：to launch a rocket。`},
    orbit:{zh:`軌道`,en:`orbit`,ipa:`/ˈɔːrbɪt/`,pos:`名詞 noun`,note:`繞著地球（或其他星球）一直轉的路線。要飛得夠快，才不會掉下來。`},
    fail:{zh:`失敗`,en:`fail`,ipa:`/feɪl/`,pos:`動詞 verb`,note:`沒有成功。名詞是 failure。`},
    team:{zh:`團隊`,en:`team`,ipa:`/tiːm/`,pos:`名詞 noun`,note:`一起完成一件事的一群人。`},
    test:{zh:`試驗`,en:`test`,ipa:`/tɛst/`,pos:`名詞 noun`,note:`先試試看、收集資料，看哪裡要改。也有「考試」的意思。`},
    reuse:{zh:`重複使用`,en:`reuse`,ipa:`/ˌriːˈjuːz/`,pos:`動詞 verb`,note:`用過的東西再用一次。re- 有「再一次」的意思。`},
    land:{zh:`降落`,en:`land`,ipa:`/lænd/`,pos:`動詞 verb`,note:`從空中回到地面。名詞 land 是「陸地」。`},
    stage:{zh:`（火箭的）一節`,en:`stage`,ipa:`/steɪdʒ/`,pos:`名詞 noun`,note:`火箭分成好幾節，first stage 是最下面、最大的第一節。`},
    vacuum:{zh:`真空`,en:`vacuum`,ipa:`/ˈvækjuːm/`,pos:`名詞 noun`,note:`幾乎沒有空氣的地方，例如太空。`},
    cost:{zh:`花費`,en:`cost`,ipa:`/kɔːst/`,pos:`名詞 noun`,note:`做一件事要花多少錢。`}
  },

  sources: [
    {n:1, t:`U.S. Department of Energy, FuelEconomy.gov：All-Electric Vehicles`, u:`https://www.fueleconomy.gov/feg/evtech.shtml`},
    {n:2, t:`U.S. Department of Energy, Alternative Fuels Data Center：How Do All-Electric Cars Work?`, u:`https://afdc.energy.gov/vehicles/how-do-all-electric-cars-work`},
    {n:3, t:`Nobel Prize in Chemistry 2019：Popular information 與 Scientific background（諾貝爾基金會）；原 DOE Energy Saver 文章存檔（2025/1/15）`, u:`https://www.nobelprize.org/prizes/chemistry/2019/popular-information/`, u2:`https://web.archive.org/web/20250115012747/https://www.energy.gov/energysaver/articles/how-lithium-ion-batteries-work`, u3:`https://www.nobelprize.org/uploads/2019/10/advanced-chemistryprize2019.pdf`},
    {n:4, t:`Encyclopaedia Britannica：Elon Musk（2026/11/29 更新）`, u:`https://www.britannica.com/money/Elon-Musk`},
    {n:5, t:`Tesla, Inc. 向美國證管會提交的 10-K/A 年報修正（2026/4/30），董事介紹`, u:`https://www.sec.gov/Archives/edgar/data/1318605/000110465926053166/tm2611837d1_10ka.htm`},
    {n:6, t:`Elon Musk，〈The Secret Tesla Motors Master Plan (just between you and me)〉，Tesla 官方部落格，2006/8/2（網際網路檔案館存檔）`, u:`https://web.archive.org/web/20130101000000/http://www.teslamotors.com/blog/secret-tesla-motors-master-plan-just-between-you-and-me`},
    {n:7, t:`SpaceX 官網 Updates：Falcon 1 首飛更新，2006/3/24–3/25（網際網路檔案館存檔）`, u:`https://web.archive.org/web/20060428172050/http://www.spacex.com:80/updates.php`},
    {n:8, t:`SpaceX 官網 Updates：DemoFlight 2 Preliminary Review（2007/3/20）、Post Flight Data Review Positive（2007/3/27）（存檔）`, u:`https://web.archive.org/web/20070410000000/http://www.spacex.com/updates.php`},
    {n:9, t:`SpaceX 官網 Updates：Message from Elon Musk，2008/8/2 與 Falcon 1, Flight 3 Mission Summary，2008/8/6（存檔）`, u:`https://web.archive.org/web/20080905183518/http://spacex.com/updates.php`},
    {n:10, t:`SpaceX 新聞稿：SpaceX Successfully Launches Falcon 1 to Orbit，2008/9/28（存檔）`, u:`https://web.archive.org/web/20081002034531/http://www.spacex.com:80/press.php?page=20080928`},
    {n:11, t:`SpaceX 官網：Reusability: The Key to Making Human Life Multi-Planetary，2013/3/31（存檔）`, u:`https://web.archive.org/web/20140108113329/http://www.spacex.com:80/news/2013/03/31/reusability-key-making-human-life-multi-planetary`},
    {n:12, t:`SpaceX 官網：ORBCOMM-2 Mission（2015/12/21）`, u:`https://www.spacex.com/launches/orbcomm2`},
    {n:13, t:`SpaceX 官網：SES-10 Mission（2017/3/30）；SpaceX SES-10 官方直播（YouTube）`, u:`https://www.youtube.com/watch?v=xsZSXav4wI8`},
    {n:14, t:`SpaceX 官網：Falcon 9 介紹頁（格狀翼、可重複飛行；2020/5/24 存檔版另有四隻著陸腳與引擎減速的說明）`, u:`https://www.spacex.com/vehicles/falcon-9/`, u2:`https://web.archive.org/web/20200524024922/https://www.spacex.com/vehicles/falcon-9/`},
    {n:15, t:`SpaceX CRS-9 任務新聞資料（NASA 網站存放，2016/7），任務時間表`, u:`https://www.nasa.gov/wp-content/uploads/2018/07/spacex_crs9_press_kit.pdf`},
    {n:17, t:`U.S. Department of Energy, FuelEconomy.gov：Where the Energy Goes: Gasoline Vehicles`, u:`https://www.fueleconomy.gov/feg/atv.shtml`},
    {n:16, t:`NASA APOD：Falcon 9 First Stage Landing（2015/12/28）`, u:`https://science.nasa.gov/image-article/apod-2015-december-28-falcon-9-first-stage-landing/`}
  ],

  next:{1:{zh:`讀完了，換中英對照再讀一遍`},2:{zh:`再來，用全英文讀一遍`},3:{zh:`讀完三輪了，說說你的感覺`}},

  level:{
    beg:{
      label:`入門版`,
      keys:['gas','electricity','charge','battery','motor','rocket','orbit','fail','team','reuse','land'],
      pages:[
        {h:{zh:`這台車為什麼不用加油？`,en:`Why Doesn’t This Car Need Gas?`}, blocks:[
          {t:'p', zh:`路上有一種車，從來不去加油站。它叫 Tesla（特斯拉）。它不用<w k="gas">汽油</w>，用的是<w k="electricity">電</w>。`,
                  en:`There is a car that never goes to a gas station. It is called a Tesla. It does not use <w k="gas">gasoline</w>. It uses <w k="electricity">electricity</w>.`, src:[1,2]},
          {t:'p', zh:`回到家，把插頭插上，就像幫手機<w k="charge">充電</w>一樣。`,
                  en:`At home, you plug it in, just like you <w k="charge">charge</w> a phone.`, src:[2]}
        ]},
        {h:{zh:`電怎麼讓車子跑？`,en:`How Does Electricity Make a Car Go?`}, blocks:[
          {t:'p', zh:`車子底下有一大塊<w k="battery">電池</w>，裡面存著電。電送到<w k="motor">馬達</w>，馬達一轉，輪子就跟著轉。`,
                  en:`Under the car there is a big <w k="battery">battery</w> that stores electricity. The electricity goes to a <w k="motor">motor</w>. When the motor turns, the wheels turn too.`, src:[2]},
          {t:'p', zh:`汽油車要把汽油燒掉，車子才會動。燒的時候，很多能量變成熱，跑掉了。電動車比較不會浪費。`,
                  en:`A gas car must burn gasoline to move. When it burns, a lot of energy turns into heat and is lost. An electric car wastes less.`, src:[1,17]},
          {t:'fig', id:'energy'}
        ]},
        {h:{zh:`帶領 Tesla 的人`,en:`The Man Who Leads Tesla`}, blocks:[
          {t:'p', zh:`帶領 Tesla 的人叫伊隆・馬斯克（Elon Musk）。他 1971 年在南非出生。12 歲時，他寫了一個電腦遊戲，賣給了一本電腦雜誌。`,
                  en:`The man who leads Tesla is Elon Musk. He was born in South Africa in 1971. When he was 12, he made a computer game and sold it to a computer magazine.`, src:[4]},
          {t:'p', zh:`2002 年，他開了一家做<w k="rocket">火箭</w>的公司，叫 SpaceX。2008 年起，他也當 Tesla 的執行長，就是公司裡負責做最後決定的人。`,
                  en:`In 2002, he started a <w k="rocket">rocket</w> company called SpaceX. Since 2008, he has also been the CEO of Tesla, the person who makes the final decisions there.`, src:[5]},
          {t:'fig', id:'timeline'}
        ]},
        {h:{zh:`火箭失敗了三次`,en:`The Rocket Failed Three Times`}, blocks:[
          {t:'p', zh:`SpaceX 的第一枚火箭叫「獵鷹 1 號」。2006 年第一次發射，飛了不到半分鐘就漏油起火，掉了下來。`,
                  en:`SpaceX’s first rocket was called Falcon 1. On its first launch in 2006, fuel leaked and caught fire in less than half a minute, and the rocket fell.`, src:[7]},
          {t:'p', zh:`2007 年第二次，火箭飛到了太空，可是裡面的燃料像碗裡的湯一樣晃來晃去，沒能進入<w k="orbit">軌道</w>。2008 年 8 月第三次，又<w k="fail">失敗</w>了。`,
                  en:`On the second try in 2007, the rocket reached space, but the fuel inside sloshed like soup in a bowl, and it did not reach <w k="orbit">orbit</w>. On the third try in August 2008, it <w k="fail">failed</w> again.`, src:[8,9]},
          {t:'quote', zh:`「這次沒有進入軌道，顯然是很大的失望。……我永遠不會放棄，我是說永遠。」`,
                      en:`“It was obviously a big disappointment not to reach orbit on this flight. … For my part, I will never give up and I mean never.”`,
                      who:{zh:`馬斯克，第三次失敗當天寫給員工的信，2008 年 8 月 2 日`,en:`Elon Musk, message to employees, August 2, 2008`}, src:[9]},
          {t:'guess', zh:`我們不知道他那天心裡還想了什麼。他在信裡先說出「失望」，再說「不放棄」。我們猜，把難過老實說出來，也許能讓大家更有力氣再試一次。`,
                      en:`We don’t know what else he felt that day. In his message, he said “disappointment” first, then “never give up.” We guess that saying the sad part honestly may help a team find the strength to try again.`}
        ]},
        {h:{zh:`第四次`,en:`The Fourth Try`}, blocks:[
          {t:'p', zh:`2008 年 9 月 28 日，第四次發射成功了！獵鷹 1 號進入了繞著地球轉的軌道。`,
                  en:`On September 28, 2008, the fourth launch worked! Falcon 1 went into orbit around Earth.`, src:[10]},
          {t:'quote', zh:`「今天是 SpaceX 很棒的一天，也是一個很棒的<w k="team">團隊</w>付出非常多努力的成果。」`,
                      en:`“This is a great day for SpaceX and the culmination of an enormous amount of work by a great <w k="team">team</w>.”`,
                      who:{zh:`馬斯克，SpaceX 新聞稿，2008 年 9 月 28 日`,en:`Elon Musk, SpaceX press release, September 28, 2008`}, src:[10]},
          {t:'fig', id:'falcon1'}
        ]},
        {h:{zh:`會自己回家的火箭`,en:`A Rocket That Comes Home`}, blocks:[
          {t:'p', zh:`以前的火箭飛一次就丟掉。這就好像搭一次飛機，就把飛機丟掉一樣，非常貴。`,
                  en:`In the past, a rocket flew only once and was thrown away. That is like throwing away an airplane after one trip. It costs a lot.`, src:[11]},
          {t:'img', src:'rocket-landing.jpg', w:1024, h:768, zh:`AI 插畫：一節白色火箭噴著火，伸出腳，慢慢降落到海邊的圓形降落場。`, en:`AI illustration: a white rocket stage with its legs out, slowly landing on a round pad by the sea.`, cap:{zh:`AI 插畫，示意用。不是照片，火箭樣子也只取大概。`,en:`AI illustration. Not a photo; the rocket shape is only approximate.`}},
          {t:'p', zh:`SpaceX 讓「獵鷹 9 號」最下面那一節自己飛回來。它會翻身、點火減速，最後伸出腳，站著<w k="land">降落</w>。2015 年 12 月，第一次成功。`,
                  en:`SpaceX made the bottom part of Falcon 9 fly back by itself. It turns around, fires its engines to slow down, puts out its legs, and <w k="land">lands</w> standing up. It first worked in December 2015.`, src:[12,14,15]},
          {t:'fig', id:'landing'},
          {t:'p', zh:`2017 年 3 月，一節飛過的火箭又飛上了天。這是第一次有這麼大的火箭被<w k="reuse">重複使用</w>。`,
                  en:`In March 2017, a rocket part that had already flown went up again. It was the first time a rocket this big was <w k="reuse">reused</w>.`, src:[13]}
        ]}
      ],
      think:[
        {zh:`如果你做一件事失敗了三次，你還會想試第四次嗎？什麼會讓你想再試？`, en:`If you failed at something three times, would you try a fourth time? What would make you want to try again?`},
        {zh:`電動車不用加油，那它的電是從哪裡來的？`, en:`An electric car doesn’t need gas. So where does its electricity come from?`},
        {zh:`火箭成功的那天，馬斯克說是「團隊」的努力。你覺得，一件大事是一個人做成的，還是很多人？`, en:`On the day the rocket worked, Musk talked about the team’s work. Is a big thing done by one person, or by many people?`},
        {zh:`你家有沒有用一次就丟的東西？可以怎麼讓它再用一次？`, en:`Is there something at home that you use once and throw away? How could you use it again?`}
      ]
    },

    adv:{
      label:`進階版`,
      keys:['electricity','battery','ion','motor','energy','waste','rocket','launch','orbit','test','stage','vacuum','reuse','land','cost'],
      pages:[
        {h:{zh:`這台車為什麼不用加油？`,en:`Why Doesn’t This Car Need Gas?`}, blocks:[
          {t:'p', zh:`Tesla 是純電動車。它沒有油箱，也沒有排氣管，車上的<w k="motor">馬達</w>只靠<w k="battery">電池</w>裡存的<w k="electricity">電</w>來轉動輪子。要補充能量時，就把車子插上家裡的插座或充電站。`,
                  en:`A Tesla is an all-electric car. It has no fuel tank and no tailpipe. Its <w k="motor">motor</w> turns the wheels using only the <w k="electricity">electricity</w> stored in its <w k="battery">battery</w>. To get more energy, you plug the car into an outlet or a charging station.`, src:[1,2]}
        ]},
        {h:{zh:`電池裡發生了什麼事？`,en:`What Happens Inside the Battery?`}, blocks:[
          {t:'p', zh:`Tesla 用的是鋰離子電池。電池裡有兩邊，鋰<w k="ion">離子</w>可以在兩邊之間來回跑。充電時，插座的電把鋰離子推到其中一邊存起來；開車時，鋰離子跑回另一邊，電子就從外面的電路繞過去，推動馬達。`,
                  en:`A Tesla uses lithium-ion batteries. A battery has two sides, and lithium <w k="ion">ions</w> can move back and forth between them. When charging, electricity from the outlet pushes the ions to one side to be stored. When driving, the ions move back, and electrons travel around through the outside circuit to power the motor.`, src:[3,6]},
          {t:'fig', id:'battery'},
          {t:'p', zh:`美國能源部的資料說，電動車能把從電網來的電，超過 77% 用在推動輪子；汽油車只能把汽油<w k="energy">能量</w>的大約 12% 到 30% 用在輪子上，其他大多變成熱<w k="waste">浪費</w>掉了。`,
                  en:`According to the U.S. Department of Energy, an electric car uses more than 77% of the electricity from the grid to turn its wheels. A gas car uses only about 12% to 30% of the <w k="energy">energy</w> in gasoline. Most of the rest is <w k="waste">wasted</w> as heat.`, src:[1,17]},
          {t:'fig', id:'energy'},
          {t:'p', zh:`不過，事情不只一面。電動車自己不排廢氣，但發電廠可能會排放，要看電是用什麼方法發的。電池也很貴，充飽電可能要好幾個小時。`,
                  en:`But there is more than one side to the story. An electric car has no exhaust, but the power plant that makes the electricity may. It depends on how the electricity is made. Batteries are also expensive, and a full charge can take hours.`, src:[1]}
        ]},
        {h:{zh:`一個寫給大家看的「祕密計畫」`,en:`A “Secret Plan” Written for Everyone`}, blocks:[
          {t:'p', zh:`伊隆・馬斯克 1971 年生於南非，12 歲寫了一個電腦遊戲賣給雜誌。2002 年他創立火箭公司 SpaceX；2004 年加入 Tesla 董事會，是早期主要的出資人；2008 年 10 月起擔任 Tesla 執行長。`,
                  en:`Elon Musk was born in South Africa in 1971. At 12, he made a computer game and sold it to a magazine. In 2002 he founded the rocket company SpaceX. In 2004 he joined Tesla’s board as an early main investor, and since October 2008 he has been Tesla’s CEO.`, src:[4,5,6]},
          {t:'p', zh:`2006 年，他在 Tesla 部落格公開了一份「祕密總體計畫」：先做跑車，用賺到的錢做比較便宜的車，再用那些錢做更便宜的車。他的理由是：新科技剛開始時，每一台都很貴，要先賣給願意多付錢的人，再慢慢把價格降下來。`,
                  en:`In 2006, he posted a “secret master plan” on Tesla’s blog: build a sports car, use that money to build a cheaper car, then use that money to build an even cheaper car. His reason: new technology costs a lot at first, so you sell to people willing to pay more, then bring the price down step by step.`, src:[6]},
          {t:'fig', id:'timeline'}
        ]},
        {h:{zh:`三次失敗，每一次都留下線索`,en:`Three Failures, Three Clues`}, blocks:[
          {t:'p', zh:`2006 年 3 月，獵鷹 1 號第一次<w k="launch">發射</w>。升空約 25 秒，燃料洩漏引起火災，引擎在第 29 秒停了下來。馬斯克在官網上寫：那些成功的火箭公司，一路上也都吃過苦頭。他還列出例子：飛馬座火箭前 9 次只成功 5 次，聯盟號前 21 次只成功 9 次。`,
                  en:`In March 2006, Falcon 1 made its first <w k="launch">launch</w>. About 25 seconds after liftoff, a fuel leak started a fire, and the engine shut down at 29 seconds. Musk wrote on the website that the launch companies that succeeded also “took their lumps along the way.” He listed examples: only 5 of the first 9 Pegasus launches succeeded, and only 9 of the first 21 Soyuz launches.`, src:[7]},
          {t:'p', zh:`2007 年 3 月第二次，火箭飛到約 289 公里高，但速度只到每秒 5.1 公里，進入軌道需要每秒 7.5 公里。原因是液態氧在槽裡越晃越大。`,
                  en:`On the second try in March 2007, the rocket reached about 289 km high, but its speed was only 5.1 km per second. Getting into orbit needs 7.5 km per second. The reason: the liquid oxygen in the tank sloshed more and more.`, src:[8]},
          {t:'quote', zh:`「想像你捧著一碗湯，用很小的動作左右移動，直到整碗湯劇烈晃動。」`,
                      en:`“Imagine holding a bowl of soup and moving it from side to side with small movements, until the entire soup mass is shifting dramatically.”`,
                      who:{zh:`馬斯克向非工程師解釋第二次飛行的問題，SpaceX 官網，2007 年 3 月 27 日`,en:`Elon Musk explaining flight two, SpaceX website, March 27, 2007`}, src:[8]},
          {t:'p', zh:`2008 年 8 月第三次，第一<w k="stage">節</w>關掉引擎後還留著一點點推力，又撞上了第二節。這點推力在德州的地面<w k="test">試驗</w>台上幾乎量不出來，因為地面有空氣壓著；可是在幾乎沒有空氣的<w k="vacuum">真空</w>裡，它就夠大了。馬斯克寫道，只要把關引擎和分離之間的時間再拉長一點點，就能救回這次任務。`,
                  en:`On the third try in August 2008, the first <w k="stage">stage</w> still had a tiny push after its engine shut down, and it bumped into the second stage. On the ground <w k="test">test</w> stand in Texas, this push barely showed up, because the air pressed against it. But in the near-empty <w k="vacuum">vacuum</w> of space, it was enough. Musk wrote that a very small increase in the time between engine shutdown and separation would have saved the mission.`, src:[9]},
          {t:'quote', zh:`「這次沒有進入軌道，顯然是很大的失望。……我永遠不會放棄，我是說永遠。」`,
                      en:`“It was obviously a big disappointment not to reach orbit on this flight. … For my part, I will never give up and I mean never.”`,
                      who:{zh:`馬斯克，第三次失敗當天寫給員工的信，2008 年 8 月 2 日`,en:`Elon Musk, message to employees, August 2, 2008`}, src:[9]},
          {t:'guess', zh:`他那幾天的心情，公開資料裡只看得到這封信。信裡同一段話，先承認失望，再講下一步：第四枚火箭幾乎準備好了。我們推測，把「接下來做什麼」說清楚，可能是他和團隊撐過失望的方法之一。`,
                      en:`The only public record of his feelings those days is this message. In it, he first admits the disappointment, then talks about the next step: rocket number four was almost ready. We guess that making the next step clear may have been one way he and his team got through the disappointment.`}
        ]},
        {h:{zh:`第四次：正中紅心`,en:`The Fourth Try: Right in the Bull’s-Eye`}, blocks:[
          {t:'p', zh:`2008 年 9 月 28 日，獵鷹 1 號從太平洋上的小島發射，進入地球<w k="orbit">軌道</w>。SpaceX 說，這是第一枚由私人公司自行研發的液體燃料火箭，成功繞行地球。`,
                  en:`On September 28, 2008, Falcon 1 launched from a small island in the Pacific Ocean and reached Earth <w k="orbit">orbit</w>. SpaceX said it was the first privately developed liquid-fuel rocket to orbit the Earth.`, src:[10]},
          {t:'quote', zh:`「今天是 SpaceX 很棒的一天，也是一個很棒的團隊付出非常多努力的成果。……資料顯示，我們非常精準地進入軌道，正中紅心。」`,
                      en:`“This is a great day for SpaceX and the culmination of an enormous amount of work by a great team. … The data shows we achieved a super precise orbit insertion—middle of the bull’s-eye.”`,
                      who:{zh:`馬斯克，SpaceX 新聞稿，2008 年 9 月 28 日`,en:`Elon Musk, SpaceX press release, September 28, 2008`}, src:[10]},
          {t:'fig', id:'falcon1'}
        ]},
        {h:{zh:`為什麼要讓火箭回家？`,en:`Why Bring the Rocket Home?`}, blocks:[
          {t:'p', zh:`SpaceX 在 2013 年算過：獵鷹 9 號一次發射的標價約 5,400 萬美元，燃料卻只要約 20 萬美元，大約只佔 0.4%。大部分的<w k="cost">花費</w>，是在造一枚只飛一次的火箭。客機的價錢跟火箭差不多，卻可以飛上萬次。`,
                  en:`In 2013, SpaceX did the math: a Falcon 9 launch had a list price of about $54 million, but the fuel cost only about $200,000, around 0.4%. Most of the <w k="cost">cost</w> was building a rocket that flew only once. An airliner costs about the same, but it can fly tens of thousands of times.`, src:[11]},
          {t:'fig', id:'cost'},
          {t:'quote', zh:`「如果有人能想出辦法，像飛機一樣有效地重複使用火箭，上太空的花費可以降低到原本的百分之一。」`,
                      en:`“If one can figure out how to effectively reuse rockets just like airplanes, the cost of access to space will be reduced by as much as a factor of a hundred.”`,
                      who:{zh:`馬斯克，SpaceX 官網，2013 年 3 月 31 日`,en:`Elon Musk, SpaceX website, March 31, 2013`}, src:[11]},
          {t:'p', zh:`回收的是第一節，因為它最大，裡面有九具引擎。SpaceX 在 2017 年的官方直播裡說，第一節大約佔整枚火箭成本的 80%。`,
                  en:`The part they bring back is the first stage, because it is the biggest and has nine engines. In its 2017 webcast, SpaceX said the first stage makes up about 80% of the rocket’s cost.`, src:[13,14]}
        ]},
        {h:{zh:`火箭怎麼站著降落？`,en:`How Does a Rocket Land Standing Up?`}, blocks:[
          {t:'img', src:'rocket-landing.jpg', w:1024, h:768, zh:`AI 插畫：一節白色火箭噴著火，伸出腳，慢慢降落到海邊的圓形降落場。`, en:`AI illustration: a white rocket stage with its legs out, slowly landing on a round pad by the sea.`, cap:{zh:`AI 插畫，示意用。不是照片，火箭樣子也只取大概。`,en:`AI illustration. Not a photo; the rocket shape is only approximate.`}},
          {t:'p', zh:`第一節在升空約 2 分 20 秒後關掉引擎、和第二節分開。接著它翻過身，點火往回飛；快回到大氣層時再點火減速；格狀翼像舵一樣調整方向；最後一次點火，伸出四隻腳，在升空後約 7 到 8 分鐘<w k="land">降落</w>。`,
                  en:`About 2 minutes and 20 seconds after liftoff, the first stage shuts down and separates. Then it turns around and fires its engines to fly back. Near the atmosphere, it fires again to slow down. Grid fins steer it like rudders. With one last burn, it puts out four legs and <w k="land">lands</w> about 7 to 8 minutes after liftoff.`, src:[14,15]},
          {t:'fig', id:'landing'},
          {t:'p', zh:`2015 年 12 月 21 日，第一節第一次成功降落在陸地上。2017 年 3 月 30 日，一節飛過的火箭再次發射，這是世界上第一次「重飛」能進入軌道的火箭。`,
                  en:`On December 21, 2015, a first stage landed on the ground for the first time. On March 30, 2017, a first stage that had flown before launched again. It was the world’s first reflight of an orbital-class rocket.`, src:[12,13,16]}
        ]}
      ],
      think:[
        {zh:`第二次飛行後，馬斯克說「試飛」和「正式任務」的成功標準不一樣：試飛只要收集到夠多資料，就算部分成功。你同意嗎？你寫練習卷和考試時，「成功」的意思一樣嗎？`, en:`After flight two, Musk said success means different things for a test flight and a real mission: a test flight partly succeeds if it gathers enough data. Do you agree? Does “success” mean the same thing for a practice sheet and a test?`},
        {zh:`第三次失敗的原因，在地面試驗時幾乎量不出來。你覺得，怎樣才能在出事之前找到這種「看不見」的問題？`, en:`The cause of the third failure barely showed up in ground tests. How could people find this kind of “invisible” problem before something goes wrong?`},
        {zh:`電動車不排廢氣，但發電廠可能會。如果你要判斷一台車環不環保，你會想知道哪些資料？`, en:`Electric cars have no exhaust, but power plants may. If you wanted to judge whether a car is good for the environment, what facts would you want to know?`},
        {zh:`新科技一開始都很貴。「先賣貴的，再做便宜的」這個計畫，對誰有好處？有沒有人會被留在後面？`, en:`New technology is expensive at first. Who benefits from the plan “sell the expensive one first, then make cheaper ones”? Could anyone be left behind?`},
        {zh:`很多人對馬斯克有很不一樣的看法。了解一個人做出的發明和用的方法，跟喜不喜歡這個人，可以分開來想嗎？`, en:`People have very different opinions about Musk. Can we think about what a person invented and how they worked separately from whether we like that person?`}
      ]
    }
  }
};

/* 轉述來源說明：沒能讀到最原始頁面或影片，只讀到摘錄或逐字稿的事實（文中不加記號，統一列在文末） */
window.MAG_CONTENT.secondary = [
  {where:{zh:`進階版第 6 頁「為什麼要讓火箭回家？」`,en:`Advanced, page 6 “Why Bring the Rocket Home?”`},
   what:{zh:`SpaceX 在 2017 年的官方直播裡說，第一節大約佔整枚火箭成本的 80%`,en:`In its 2017 webcast, SpaceX said the first stage makes up about 80% of the rocket’s cost`},
   from:{zh:`出自 SpaceX SES-10 任務官方直播（來源 13）。我們讀的是搜尋結果裡提供的直播逐字稿（原話："it actually makes up about 80% of the cost"），沒有親自看完影片。`,en:`From SpaceX’s official SES-10 webcast (source 13). We read a transcript supplied in search results (“it actually makes up about 80% of the cost”) and did not watch the video ourselves.`}},
  {where:{zh:`入門版第 6 頁、進階版第 7 頁`,en:`Beginner page 6; advanced page 7`},
   what:{zh:`獵鷹 9 號第一節有四隻著陸腳、降落前展開，引擎也用來掉頭和減速；2017 年 3 月 30 日 SES-10 任務重飛一枚飛過的第一節`,en:`The Falcon 9 first stage has four landing legs that unfold before landing, and its engines also turn it around and slow it down; on March 30, 2017, the SES-10 mission reflew a first stage that had flown before`},
   from:{zh:`出自 SpaceX 官網 Falcon 9 頁面的 2020 年存檔版（來源 14）與 SES-10 頁面（來源 13）。這幾句我們讀到的是搜尋結果裡的頁面摘錄，沒有逐字讀完整頁。`,en:`From the 2020 archived SpaceX Falcon 9 page (source 14) and the SES-10 page (source 13). We read page excerpts shown in search results, not the full pages word for word.`}},
  {where:{zh:`進階版第 7 頁`,en:`Advanced, page 7`},
   what:{zh:`約 2 分 20 秒關引擎分離；回推、再入、降落各點火一次；約 7 到 8 分鐘降落`,en:`Engine shutdown and separation at about 2 minutes 20 seconds; one burn each to fly back, to re-enter, and to land; touchdown after about 7 to 8 minutes`},
   from:{zh:`出自 CRS-9 任務新聞資料（NASA 網站存放，來源 15）的任務時間表；讀的是搜尋結果裡的摘錄。每次任務的時間不同，文中用「約」。`,en:`From the CRS-9 mission press kit hosted on NASA’s website (source 15). We read an excerpt shown in search results. Timing differs from mission to mission, so the text says “about.”`}},
  {where:{zh:`進階版第 2 頁「電池裡發生了什麼事？」`,en:`Advanced, page 2 “What Happens Inside the Battery?”`},
   what:{zh:`鋰離子在正負極之間來回移動；充電時到負極、放電時回正極`,en:`Lithium ions move back and forth between the two electrodes: to the negative side when charging, back to the positive side when discharging`},
   from:{zh:`出自諾貝爾基金會 2019 年化學獎說明（來源 3），並對照美國能源部 Energy Saver 原文的 2025 年存檔。原網址已失效。`,en:`From the Nobel Foundation’s 2019 Chemistry Prize explanations (source 3), checked against a 2025 archive of the original U.S. Department of Energy Energy Saver article. The original URL no longer works.`}}
];
