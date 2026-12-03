/* 第 3 篇的圖解。全息圖做法：每張圖先講全貌，再分主要、次要、輔助三層，不塞成一張大圖。 */
window.MAG_FIGS = (function(){
  const Z = (zh, en) => `<span class="zh" lang="zh-Hant">${zh}</span><span class="en" lang="en">${en}</span>`;
  const head = (zh, en) => `<h3 class="fig-h">${Z(zh, en)}</h3>`;
  const lead = (zh, en) => `<p class="dg-lead">${Z('<b>全貌：</b>'+zh, '<b>Big picture:</b> '+en)}</p>`;
  const key = rows => `<ol class="dg-key">${rows.map(([c,zh,en]) => `<li class="k-${c}"><i></i>${Z(`<b>${{main:'主要',sec:'次要',aux:'輔助'}[c]}</b>${zh}`, `<b>${{main:'Main',sec:'Next',aux:'Extra'}[c]}</b> ${en}`)}</li>`).join('')}</ol>`;
  const cap = (zh, en) => `<p class="fig-cap">${Z(zh, en)}</p>`;

  const F = {};
  F.energy = () => `${head('圖解・同樣的能量，有多少拿去轉輪子？','Diagram: How Much Energy Turns the Wheels?')}
    ${lead('把能量想成 100 份，看看各有幾份真的用在推動輪子。','Think of the energy as 100 parts. How many parts really turn the wheels?')}
    <div class="bars" role="img" aria-label="電動車超過 77 份用在輪子；汽油車只有大約 12 到 30 份。">
      <div class="bar-row"><p class="bar-name">${Z('電動車','Electric car')}</p>
        <div class="bar-track"><div class="bar-fill main" style="width:77%"></div></div>
        <p class="bar-num">${Z('超過 77 份','over 77')}</p></div>
      <div class="bar-row"><p class="bar-name">${Z('汽油車','Gas car')}</p>
        <div class="bar-track"><div class="bar-fill sec" style="width:12%"></div><div class="bar-fill sec-soft" style="left:12%;width:18%"></div></div>
        <p class="bar-num">${Z('約 12–30 份','about 12–30')}</p></div>
    </div>
    ${key([['main','橘色長條：電動車，大部分的電都拿去轉輪子。','Orange: an electric car uses most of its electricity to turn the wheels.'],
           ['sec','綠色長條：汽油車，大部分能量變成熱跑掉。','Green: a gas car loses most of its energy as heat.'],
           ['aux','淡綠色是範圍：不同的車、不同的路況，數字不一樣。','Light green is a range: it changes with the car and the road.']])}
    ${cap('資料：美國能源部 FuelEconomy.gov。電動車的數字是從電網的電算起。','Source: U.S. Department of Energy, FuelEconomy.gov. The electric car number starts from grid electricity.')}`;

  F.battery = () => `${head('圖解・鋰離子在電池裡來回跑','Diagram: Lithium Ions Move Back and Forth')}
    ${lead('電池有兩邊，鋰離子在中間來回移動；電子走外面的路。','A battery has two sides. Lithium ions move between them; electrons take the outside path.')}
    <div class="bat">
      <div class="bat-row"><p class="bat-tag">${Z('充電時','Charging')}</p>
        <div class="bat-cell"><span class="bat-side">${Z('正極','Cathode')}</span><span class="bat-flow to-r" aria-hidden="true"></span><span class="bat-side">${Z('負極','Anode')}</span></div>
        <p class="bat-note">${Z('插座的電，把鋰離子推到負極存起來。','Power from the outlet pushes ions to the anode.')}</p></div>
      <div class="bat-row"><p class="bat-tag">${Z('開車時','Driving')}</p>
        <div class="bat-cell"><span class="bat-side">${Z('正極','Cathode')}</span><span class="bat-flow to-l" aria-hidden="true"></span><span class="bat-side">${Z('負極','Anode')}</span></div>
        <p class="bat-note">${Z('鋰離子跑回正極；電子從外面繞過去，推動馬達。','Ions move back; electrons go around the outside and power the motor.')}</p></div>
    </div>
    ${key([['main','鋰離子的方向：充電和開車剛好相反。','Ion direction: charging and driving go opposite ways.'],
           ['sec','電子不穿過電池中間，而是走外面的電路，所以能推動馬達。','Electrons don’t cross the middle; they take the outside circuit, so they can run the motor.'],
           ['aux','正極、負極是電池兩端的名字。','Cathode and anode are names for the two ends.']])}
    ${cap('依美國能源部〈How Lithium-ion Batteries Work〉簡化，示意用。','Simplified from the U.S. Department of Energy, “How Lithium-ion Batteries Work.” For illustration only.')}`;

  F.timeline = () => {
    const ev = [
      ['1971','p','出生於南非','Born in South Africa'],
      ['2002','x','創立 SpaceX','Starts SpaceX'],
      ['2004','t','加入 Tesla 董事會','Joins Tesla’s board'],
      ['2006','x','獵鷹 1 號第一次發射失敗','Falcon 1 fails on its first launch'],
      ['2008','x','第四次發射，進入軌道','Fourth launch reaches orbit'],
      ['2008','t','擔任 Tesla 執行長','Becomes Tesla’s CEO'],
      ['2015','x','火箭第一節第一次降落成功','A first stage lands for the first time'],
      ['2017','x','飛過的第一節再次發射','A flown first stage launches again']];
    return `${head('圖解・兩條路，同時走','Diagram: Two Paths at the Same Time')}
    ${lead('一個人同時帶著兩家公司：一家做電動車，一家做火箭。','One person leads two companies at once: one makes electric cars, one makes rockets.')}
    <ol class="tl">${ev.map(([y,c,zh,en]) => `<li class="tl-${c}"><span class="tl-y">${y}</span><span class="tl-dot" aria-hidden="true"></span><p class="tl-tx">${Z(zh,en)}</p></li>`).join('')}</ol>
    ${key([['main','橘色：SpaceX 火箭這條路。','Orange: the SpaceX rocket path.'],
           ['sec','綠色：Tesla 電動車這條路。','Green: the Tesla electric car path.'],
           ['aux','灰色：他自己的事。','Grey: his own life.']])}
    ${cap('資料：大英百科、Tesla 年報、SpaceX 官網與新聞稿。','Sources: Britannica, Tesla’s annual report, SpaceX website and press releases.')}`;
  };

  F.falcon1 = () => {
    const fl = [
      ['1','2006/3/24','fail','失敗','Failed','漏油起火，第 29 秒引擎停止。','A fuel leak caused a fire; the engine stopped at 29 seconds.'],
      ['2','2007/3/20','fail','失敗','Failed','到了太空，但燃料晃動，速度不夠。','Reached space, but sloshing fuel kept it too slow.'],
      ['3','2008/8/2','fail','失敗','Failed','分離時，第一節又撞上第二節。','At separation, the first stage bumped the second.'],
      ['4','2008/9/28','ok','成功','Success','進入地球軌道，「正中紅心」。','Reached Earth orbit, “middle of the bull’s-eye.”']];
    return `${head('圖解・獵鷹 1 號的四次發射','Diagram: Four Launches of Falcon 1')}
    ${lead('前三次都沒進入軌道，每一次失敗的原因都不一樣。','The first three did not reach orbit, and each failed for a different reason.')}
    <ol class="f1">${fl.map(([n,d,c,zh,en,wz,we]) => `<li class="f1-${c}"><p class="f1-n">${Z('第 '+n+' 次','Flight '+n)}</p><p class="f1-d">${d}</p><p class="f1-r">${Z(zh,en)}</p><p class="f1-w">${Z(wz,we)}</p></li>`).join('')}</ol>
    ${key([['main','成功或失敗：第四次終於進入軌道。','Success or failure: the fourth one finally reached orbit.'],
           ['sec','每一次失敗的原因，都寫在 SpaceX 當時公開的說明裡。','The cause of each failure was explained in SpaceX’s public updates.'],
           ['aux','日期是美國加州時間。','Dates are California time.']])}
    ${cap('資料：SpaceX 官網 2006–2008 年的更新與新聞稿（網際網路檔案館存檔）。','Source: SpaceX website updates and press releases, 2006–2008 (archived).')}`;
  };

  F.cost = () => `${head('圖解・一次發射的錢花在哪裡？','Diagram: Where Does Launch Money Go?')}
    ${lead('2013 年，獵鷹 9 號一次發射約 5,400 萬美元，燃料只要約 20 萬美元。','In 2013, a Falcon 9 launch cost about $54 million. Fuel was only about $200,000.')}
    <div class="cost" role="img" aria-label="燃料約佔 0.4%，其餘大部分是造火箭的錢。">
      <div class="cost-bar"><div class="cost-fuel"></div></div>
      <div class="cost-lab"><p class="cost-a">${Z('燃料 約 0.4%','Fuel: about 0.4%')}</p><p class="cost-b">${Z('其餘大部分：造一枚只飛一次的火箭','Most of the rest: building a rocket that flies once')}</p></div>
    </div>
    ${key([['main','整條長條是一次發射的總價。','The whole bar is the price of one launch.'],
           ['sec','左邊那一小條是燃料，細到幾乎看不見。','The tiny sliver on the left is fuel.'],
           ['aux','數字是 SpaceX 在 2013 年公布的標價和估計。','Numbers are SpaceX’s 2013 list price and estimate.']])}
    ${cap('資料：SpaceX 官網〈Reusability〉，2013/3/31（存檔）。','Source: SpaceX, “Reusability,” March 31, 2013 (archived).')}`;

  F.landing = () => {
    const steps = [
      ['升空','Liftoff','九具引擎一起點火。','All nine engines fire.'],
      ['分離','Separation','約 2 分 20 秒，第一節關引擎，和第二節分開。','At about 2:20, the first stage shuts down and separates.'],
      ['往回飛','Boostback','翻過身，點火，掉頭飛回來。','It turns around and fires to head back.'],
      ['減速','Entry burn','快進入大氣層時，再點火減速。','Near the atmosphere, it fires again to slow down.'],
      ['轉方向','Grid fins','格狀翼在空氣裡調整方向。','Grid fins steer it through the air.'],
      ['降落','Landing','最後點火，伸出四隻腳，站著降落。','A last burn, four legs out, and it lands standing up.']];
    const pts = [[70,300],[250,60],[330,52],[450,120],[520,210],[560,300]];
    const path = 'M70 300 C 110 150, 170 80, 250 60 S 320 44, 330 52 C 400 70, 430 95, 450 120 S 505 180, 520 210 S 556 270, 560 300';
    const svg = `<svg viewBox="0 0 640 340" class="ld-svg" role="img" aria-labelledby="ld-t"><title id="ld-t">第一節火箭的飛行路線：從發射台升空、分離、掉頭、減速、轉方向，最後回到降落場。</title>
      <line x1="30" y1="312" x2="610" y2="312" class="ld-ground"/>
      <path d="${path}" class="ld-path"/>
      ${pts.map(([x,y],i) => `<g class="ld-pt${i===5?' last':''}"><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y+6}" text-anchor="middle">${i+1}</text></g>`).join('')}
      <rect x="46" y="314" width="48" height="10" rx="3" class="ld-pad"/><rect x="536" y="314" width="48" height="10" rx="3" class="ld-pad"/>
    </svg>`;
    return `${head('圖解・第一節怎麼飛回家','Diagram: How the First Stage Flies Home')}
    ${lead('第一節先往上飛，分開以後掉頭，一路減速，回到降落場。','The first stage flies up, separates, turns back, slows down, and returns to a landing pad.')}
    <div class="ld"><div class="ld-box">${svg}</div>
      <ol class="ld-steps">${steps.map(([zh,en,dz,de],i) => `<li><span class="ld-n">${i+1}</span><p>${Z(`<b>${zh}</b>${dz}`, `<b>${en}.</b> ${de}`)}</p></li>`).join('')}</ol></div>
    ${key([['main','橘色路線：第一節的飛行路線。','Orange path: the route of the first stage.'],
           ['sec','綠色圓點：每一次改變動作的時刻。','Green dots: each time it changes what it is doing.'],
           ['aux','路線只是示意，不按比例。','The path is a sketch, not to scale.']])}
    ${cap('資料：SpaceX Falcon 9 介紹頁、SpaceX CRS-9 任務時間表（NASA 網站）。','Sources: SpaceX Falcon 9 page; SpaceX CRS-9 mission timeline (NASA website).')}`;
  };
  return F;
})();
