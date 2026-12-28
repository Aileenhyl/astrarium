// Inline engravings for the 78 faces and the reversible night-sky back.
(() => {
  const major = ('The Fool|The Magician|The High Priestess|The Empress|The Emperor|The Hierophant|The Lovers|The Chariot|Strength|The Hermit|Wheel of Fortune|Justice|The Hanged Man|Death|Temperance|The Devil|The Tower|The Star|The Moon|The Sun|Judgement|The World').split('|')
  const suits = ['Wands','Cups','Swords','Pentacles']
  const ranks = 'Ace Two Three Four Five Six Seven Eight Nine Ten Page Knight Queen King'.split(' ')
  const numerals = '0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ')
  const palette = [
    ['#09282b','#165459','#6bb8a9','#143c3d'], // viridian
    ['#301926','#8f392f','#ee8552','#622636'], // carnelian
    ['#0c203a','#245784','#88c9d4','#123858'], // lapis
    ['#1f1631','#563967','#c29db8','#3c2952'], // amethyst
    ['#0d2924','#396343','#acc97c','#215047'], // jade
    ['#392427','#9c5535','#ffbb5f','#65332a']  // amber
  ]
  const seq = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('')
  const group = (s,t='',a=1) => '<g opacity="'+a+'"'+(t ? ' transform="'+t+'"' : '')+'>'+s+'</g>'
  const shift = (s,x=0,y=0,k=1,r=0) => group(s,'translate('+x+' '+y+') rotate('+r+') scale('+k+')')
  const mirror = s => s+group(s,'translate(180 0) scale(-1 1)')
  const round = n => Math.round(n*10)/10
  const polar = (x,y,r,a) => round(x+r*Math.sin(a*Math.PI/180))+' '+round(y-r*Math.cos(a*Math.PI/180))
  const radial = (n,fn) => seq(n,i=>fn(360*i/n,i))
  let serial=0
  window.cardArt = function(index) {
    const idx = Number(index), back = idx < 0, m = idx >= 0 && idx < 22
    const suit=Math.floor((idx-22)/14), rank=(idx-22)%14+1
    const title = back ? '星帷 · Asterveil 塔罗牌背' : m ? major[idx] : ranks[rank-1]+' of '+suits[suit]
    const [D,B,A,T] = palette[back?0:m?[0,1,3,4,1,5,1,2,5,0,3,2,4,0,2,1,3,0,2,5,3,4][idx]:[1,2,3,4][suit]]
    const u='astArt'+(++serial)+'-'
    const G='#e6b873',L='#ffe7ae',g='url(#'+u+'gold)',b='url(#'+u+'bg)',h='url(#'+u+'light)'
    const p=(d,f='none',s=G,w=1)=>'<path fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" d="'+d+'"/>'
    const c=(x,y,r,f='none',s=G,w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
    const line=(d,f=G,w=1)=>p(d,'none',f,w)
    const flat=(d,f=G)=>p(d,f,'none',0)
    const text=(str,y,size,ls)=>'<text x="90" y="'+y+'" fill="'+L+'" font-family="Georgia, Times New Roman, serif" font-size="'+size+'" text-anchor="middle" letter-spacing="'+ls+'">'+str.toUpperCase()+'</text>'
    const star=(x,y,r,f=L,n=4,k=.23,a=0)=>flat('M'+radial(n*2,(d,i)=>polar(x,y,i%2?k*r:r,d+a)+' ')+'Z',f)
    const crescent=(x,y,r,f=g,ang=0)=>shift(flat('M0 -20A20 20 0 1 0 14 14A20 20 0 0 1 0 -20Z',f),x,y,r/20,ang)
    const diamond=(x,y,r,f=G)=>shift(p('M0 -10L5 0 0 10 -5 0Z',f,G,1.1),x,y,r*.1)
    const rays=(x,y,r,R,n=60,s=G,w=.7,a=1)=>group(line(radial(n,(deg,i)=>'M'+polar(x,y,r,deg)+'L'+polar(x,y,r+(R-r)*[1,.44,.72,.42][i%4],deg)),s,w),'',a)
    const halo=(x,y,r,n=72,f='none')=>c(x,y,r*2,h,'none')+rays(x,y,r+5,r*1.55,n,G,.72,.85)+c(x,y,r+2.5,'none',G,.6)+c(x,y,r,f,G,1.1)
    const compass=(x,y,r)=>star(x,y,r*.92,G,8,.28,22.5)+star(x,y,r,g,8,.16)+star(x,y,r,L,4,.07)+c(x,y,r*.14,D,L,.8)+star(x,y,r*.105,L)
    const eye=(x,y,r)=>shift(p('M-28 0Q0 -25 28 0Q0 25 -28 0Z',D,L,1.35)+c(0,0,10,g)+c(0,0,7,D)+star(0,0,6,L)+line('M-21 -10Q0 -26 21 -10M-14 11Q0 20 14 11',G,.75),x,y,r/28)
    const infinity=(x,y,k=1)=>shift(line('M0 0C-33 -34 -33 34 0 0C33 -34 33 34 0 0Z',L,2.25)+star(0,0,6,G),x,y,k)
    const grain=(n,x0,y0,wd,ht)=>{
      let z=2029+idx*173
      const rand=()=>((z=z*16807%2147483647)/2147483647)
      let a='',s=''
      for(let i=0;i<n;i++){
        const x=round(x0+rand()*wd), y=round(y0+rand()*ht)
        if(i%15===0) s+=star(x,y,round(1+rand()*3))
        else a+='M'+x+' '+y+'v'+(i%3?.42:.95)
      }
      return group(line(a,L,.78)+s,'',.8)
    }
    const defs='<defs><linearGradient id="'+u+'gold" x1="0" x2=".7" y1="0" y2="1"><stop stop-color="#ffd789"/><stop offset=".38" stop-color="#ffebbd"/><stop offset=".72" stop-color="#d6a05b"/><stop offset="1" stop-color="#ffdf9a"/></linearGradient><radialGradient id="'+u+'bg" cx=".5" cy=".46" r=".69"><stop stop-color="'+B+'"/><stop offset=".78" stop-color="'+D+'"/><stop offset="1" stop-color="'+D+'"/></radialGradient><radialGradient id="'+u+'light"><stop stop-color="'+A+'" stop-opacity=".58"/><stop offset="1" stop-color="'+A+'" stop-opacity="0"/></radialGradient><clipPath id="'+u+'window"><rect x="16" y="41" width="148" height="205" rx="39"/></clipPath></defs>'
    const corner = line('M10 49V10H49M15 32V15H32M10 27Q23 26 27 10M10 37Q29 33 37 10',G,.85)+star(19,19,8,L)+diamond(31,31,3.4)+c(10,49,1.7,D)+c(49,10,1.7,D)
    const frame = '<rect x="4" y="4" width="172" height="292" rx="9" stroke="'+g+'" stroke-width="1.35" fill="none"/>'+mirror(corner+group(corner,'translate(0 300) scale(1 -1)')+line('M10 54V136M10 164V246',G,.8)+diamond(10,150,9)+diamond(10,137,2)+diamond(10,163,2))+line('M55 10H125M55 290H125',G,.8)+diamond(90,10,3)+diamond(90,290,3)
    const backArt = ()=>{
      const arch = line('M16 131V75Q90 -26 164 75V131M18 78Q90 -45 162 78M16 78C55 78 59 37 90 37S125 78 164 78M90 18V77',G,.7)
      const upper=arch+star(90,23,6)+diamond(90,41,4)+c(90,66,17,D,G,.8)+c(90,66,14,'none',G,.45)+crescent(90,66,11,g,-67.5)+star(90,62,4)+mirror(star(37,59,5)+star(53,45,3)+line('M26 85L90 125M18 100L90 125M29 73Q30 94 55 94',G,.5)+diamond(26,85,3))
      const med=c(90,150,71,D,G,.7)+c(90,150,68,'none',G,.8)+rays(90,150,63,68,120,G,.72)+c(90,150,62,'none',G,.7)+c(90,150,58,'none',G,1.1)+c(90,150,56,B,G,.4)+line(radial(12,(a)=>'M'+polar(90,150,56,a)+'L'+polar(90,150,56,a+150)),G,.65)+p('M90 85L146 182.5H34ZM90 215L146 117.5H34Z','none',L,.85)+radial(12,a=>shift(diamond(0,-60,4,D),90,150,1,a))+c(90,150,40,D,G,.9)+rays(90,150,26,40,64,G,.82)+star(90,150,48,g,12,.38)+c(90,150,25,D,G,1.8)+c(90,150,22,T,L,.7)+rays(90,150,3,21,28,G,.4)+eye(90,150,19)+radial(4,a=>shift(star(0,-70,7,L),90,150,1,a))
      return grain(130,18,25,144,250)+upper+group(upper,'rotate(180 90 150)')+med
    }
    const crown=(x,y,k=1)=>shift(p('M-27 -18L-12 -6 -15 -23 -4 -12 0 -29 4 -12 15 -23 12 -6 27 -18 20 3Q0 -3 -20 3Z',g,L)+p('M-21 0Q0 -5 21 0L20 5Q0 0 -20 5Z',D,G,1.5)+diamond(0,-10,6,D)+c(-15,-24,1.8,L)+c(15,-24,1.8,L)+star(0,-29,5),x,y,k)
    const leaf=shift(p('M0 0Q-17 -11 -6 -25Q4 -15 0 0Z',B,G,.9)+line('M0 0L-6 -21',G,.9))
    const laurel=(y=0,k=1)=>group(mirror(line('M86 233Q19 211 42 125',G,1.7)+seq(7,i=>{
      const t=(i+1)/8,x=86*(1-t)**2 + 38*t*(1-t)+42*t*t,yy=233*(1-t)**2 +422*t*(1-t)+125*t*t
      return shift(leaf,x,yy,.93,-61+10*i)+shift(leaf,x,yy,.79,12+10*i)
    })), 'translate(90 '+y+') scale('+k+') translate(-90 0)')
    const rose=(x,y,k,f=g)=>shift(radial(5,a=>shift(p('M0 0C-32 -17 -11 -26 0 -23C11 -26 32 -17 0 0',f,D,1),0,0,1,a))+radial(5,a=>shift(p('M0 1C-22 -10 -6 -19 1 -14C9 -16 16 -6 0 1',f,D,1),0,0,1,a+36))+c(0,0,5,D)+star(0,0,4,L),x,y,k)
    const feathers= mirror(p('M83 152C70 137 71 119 54 115Q34 110 18 88Q22 118 36 123L22 118Q27 137 46 141L31 140Q35 153 55 155L43 157Q49 168 65 164L57 171Q73 173 83 162Z',g,L,.7)+line('M80 157Q65 126 53 124Q36 119 23 105M64 129L34 121M66 132Q41 132 28 126M68 136Q47 139 36 135M70 140Q56 147 38 144M74 146Q57 156 49 151M79 153L55 159M81 158L66 165',D,1.05))
    const mountain= p('M10 220L48 160 66 188 93 157 125 199 146 175 178 210V274H10Z',T,A,.8)+flat('M48 160L38 188 50 177 57 191 52 176 62 185ZM93 157L75 192 89 178 93 184 94 176 109 180ZM146 175L136 195 146 188 156 187Z',g)+p('M10 212L31 191 60 219 117 175 150 212 165 195 178 200V262H10Z',D,G,.85)+line('M117 175L98 204 111 198 102 214M117 175L116 192 119 188 130 200M31 192L37 208 33 206 39 216',G,.8)
    const water=(y=198)=>shift(p('M10 0H170V80H10Z',D,G,.95)+seq(9,i=>line('M18 '+(i*6+4)+'h'+(20+(i*13)%35)+'m'+(35+(i*19)%35)+'h74',A,.6)+line('M'+(90-6-i*2)+' '+(i*6+3)+'h'+(9+i*3)+'m-14 2h13',G,1.15)),0,y)
    const cup=p('M-6 7H6L4 30L16 35V39H-16V35L-4 30Z',g,L,.8)+p('M-22 -22Q-23 10 0 13Q23 10 22 -22Z',g,L,1.3)+p('M-22 -22Q-17 -31 0 -25Q18 -31 22 -22Q0 -15 -22 -22',D,L,.9)+p('M-20 -19Q0 -13 20 -19L18 -6Q0 2 -18 -6Z',T,D,.7)+diamond(0,-11,8,L)+line('M-12 0Q0 9 12 0M-14 35H14',D,.9)+c(0,19,4,D,L,.95)+star(0,-34,7)
    const sword=p('M0 -47L6 -32 4 17H-4L-6 -32Z',g,L,.9)+flat('M0 -43L4 -30 2 17H0Z',B)+p('M-4 18L-2 36H2L4 18Z',D,L,1.3)+p('M-20 23L-14 15 -3 14 0 10 3 14 14 15 20 23 7 19H-7Z',g,L,.95)+diamond(0,17,5,D)+diamond(0,39,6)+line('M-2 24L2 26M-2 28L2 30M-2 32L2 34',G,.8)
    const wand=p('M-2 40L-4 -27H4L2 40Z',g,L,.9)+line('M-2 14Q2 10 3 4M-2 21Q2 17 3 11M-3 -10Q2 -14 3 -18',D,.9)+p('M-3 -6Q-21 -6 -19 -24Q-4 -21 -3 -6ZM3 3Q23 -1 19 -19Q4 -15 3 3Z',B,L,1.15)+line('M-3 -6L-14 -17M3 3L15 -12',G,1.4)+diamond(0,-33,12)+diamond(0,-33,6,D)+c(0,39,3,D,L,1)
    const coin=c(0,0,27,g,L,1)+c(0,0,24,D,D,.5)+c(0,0,21,B,G,1)+p('M'+radial(5,a=>polar(0,0,20,a*2)+' ')+'Z','none',L,2.6)+c(0,0,3.5,g,L,.65)
    const items=[wand,cup,sword,coin]
    const traveler = p('M59 213L71 178 86 157 99 162 109 192 128 196 104 199 87 181 66 216Z',g,L)+p('M84 113L68 145 45 178 74 171 53 192 99 174 100 133 115 155 128 134 114 141 109 119Z',B,L,1.6)+line('M93 125Q92 160 68 176M88 116Q82 139 64 160M97 137L90 172',G,1.1)+p('M84 118L86 106Q72 89 88 81L104 84L110 99L105 99L103 106L97 107L98 116Z',g,L)+p('M77 100Q69 75 94 76L111 84L96 89L89 104Q80 116 63 101Q77 104 77 100Z',D,G)+line('M84 85Q76 57 57 67L70 77M42 99L115 127',G,3.3)+p('M56 104Q27 109 38 131Q64 142 56 104Z',g,L)+star(129,132,8)+rose(128,130,.27)
    const majors = () => {
      switch(idx){
        case 0:
          return halo(114,103,34,68,g)+mountain+traveler+p('M10 203L62 199L90 216L71 223L79 256H10Z',D,G,1.25)+line('M40 202L51 216L47 212L53 230M63 205L74 214L65 218L69 238',G,.95)
        case 1:
          return halo(90,124,42,64)+infinity(90,70,1.05)+line('M49 121L34 60',L,4)+star(34,59,11)+p('M84 136L84 121Q74 116 74 100Q88 81 105 99L105 116L98 122L98 136Z',g)+p('M69 125Q55 89 86 86Q119 80 114 124L101 115L97 98L81 104L78 126Z',D)+line('M82 108L87 109M93 109L99 108M87 116L93 116',D,1.3)+p('M77 131L55 127L43 89L28 98L45 158L67 156L62 228H124L112 157L131 162L154 183L153 158L124 130L102 129L90 154Z',B,L,1.4)+p('M78 130L86 161L80 218H104L98 163L102 130L91 148Z',g,L)+line('M71 140L65 185M110 148L117 188M128 143L142 155M37 107L51 145L67 140',G,1.25)+p('M32 194H148V206H32ZM45 206H58V255H45ZM122 206H135V255H122Z',D,G,1.6)+shift(cup,59,170,.58)+shift(coin,93,176,.59)+shift(sword,129,172,.58)+rose(90,223,.57)
        case 2:
          return halo(90,104,37,60)+mirror(p('M22 96H50V225H22ZM19 86H53L49 99H22ZM18 225H54V232H18Z',D,G,1.5)+line('M28 102V221M36 102V221M44 102V221M24 95H50',G,.8)+star(36,76,9))+p('M45 253Q47 192 62 110Q64 90 90 87Q116 90 118 110Q133 192 135 253Z',B,L,1.45)+p('M90 98Q117 109 101 140L94 152L105 220H75L86 152L79 140Q63 109 90 98Z',g,L)+mirror(line('M76 107L58 211M75 130Q75 165 70 187M81 152L77 180',G,1.1))+crescent(90,78,24,g,-67.5)+c(90,72,12,g,L,1.2)+p('M68 114Q90 99 112 114L106 122Q90 114 74 122Z',D)+star(90,116,6)+c(90,193,34,D,G,1.5)+crescent(90,188,28,g,-67.5)+compass(90,180,15)
        case 3:
          return halo(90,135,42,84)+laurel()+line('M90 165V229M68 207H112',G,5)+c(90,135,36,D,L,2.1)+rose(90,135,1.25)+crown(90,84,1.03)+star(90,229,6)
        case 4:
        case 15: {
          const ram=idx===4
          const horns=ram ? p('M80 116Q61 78 31 106C8 133 37 179 54 148C59 133 43 119 37 137Q45 135 42 144C27 136 38 99 64 129Z',g,L)+line('M67 101L58 118M57 98L51 114M45 99L43 114M33 105L37 118M26 115L35 123M24 127H34M27 138L33 135',D,1.2):p('M80 120Q30 98 47 54Q6 99 65 143Z',g,L)+line('M41 90L35 95M46 99L39 106M53 106L47 118M63 113L56 126',D,1.2)
          return halo(90,145,51,80)+mirror(horns)+p('M57 143L64 116L90 107L116 116L123 143L111 162L101 191L90 202L79 191L69 162Z',D,G,2)+mirror(p('M68 151L44 156L69 164ZM68 132L86 149L72 146ZM76 160L86 154L80 177Z',g,L,.8)+line('M82 192L74 200L90 223M70 126L80 117L86 133M70 151L80 155',G,1.2))+p('M81 182Q90 177 99 182L90 191Z',g,L)+diamond(90,134,11)+line('M90 190V212',G,1.3)+(ram?crown(90,103,1.38):shift(coin,90,85,1,180))
        }
        case 5: {
          const key=c(0,-46,15,D,L,3.2)+c(0,-46,6,D,G,1.6)+line('M0 -30V67M-6 -24H6M-5 44H5M0 53H15V66L8 60L0 66',L,4)+star(0,-46,6)
          return halo(90,156,49)+shift(key,90,165,1.03,43)+shift(group(key,'scale(-1 1)'),90,165,1.03,-43)+p('M64 113Q53 87 90 64Q127 87 116 113Z',g,L)+p('M62 105Q90 95 118 105L117 115Q90 106 63 115ZM66 90Q90 82 114 90L117 98Q90 90 63 98Z',D,G)+line('M90 52V81M83 60H97',G,3.7)+diamond(90,104,10)+star(90,225,10)
        }
        case 6:
          return halo(90,123,40,68,g)+shift(feathers,0,-30)+mirror(p('M16 250L27 138C31 104 62 107 70 122L76 137L86 151L78 153L79 163L74 173L63 173Q56 183 74 196L94 211L90 250Z',D,G,1.3)+p('M73 131Q62 95 34 115L14 144L19 209Q54 193 46 152Q61 148 60 134Z',B,G)+line('M65 143L73 144M33 129Q55 172 29 187M59 121Q42 107 31 145L26 171M50 171Q46 196 41 205L65 227',G,1.1))+star(90,132,10)+p('M90 207C30 166 82 167 90 186C98 167 150 166 90 207Z',g,L)+diamond(90,223,7)
        case 7: {
          const wheel= c(0,0,25,D,L,2.6)+c(0,0,20,'none',G,1)+rays(0,0,5,21,12,G,2)+star(0,0,21,g,8,.24)+c(0,0,5,B,L,1.2)
          return halo(90,125,47,72)+crown(90,98,1.12)+feathers+p('M41 121Q90 135 139 121L128 179Q90 191 52 179Z',B,L,1.7)+p('M46 137L90 164L134 137L129 156L90 176L51 156Z',g)+compass(90,140,24)+shift(wheel,56,193)+shift(wheel,124,193)+diamond(90,224,8)
        }
        case 8:
          return halo(90,149,46,72)+infinity(90,65,1.03)+p('M90 94Q153 95 146 157L151 178L132 164L136 193L123 183L115 209L110 200L90 228L70 200L65 209L57 183L44 193L48 164L29 178L34 157Q27 95 90 94Z',g,L,1.5)+mirror(line('M75 108Q48 109 35 157M80 99Q45 103 39 127M50 147L50 164L59 174M60 164L67 181L70 196M72 180L88 212',D,1.3)+c(60,122,12,B,D,2))+p('M55 143Q59 106 90 109Q121 106 125 143L113 174Q90 205 67 174Z',D,G,2)+mirror(flat('M64 133L84 143L76 144ZM72 151L84 148L76 162Z',g)+line('M70 168Q76 180 90 168M66 157L48 153M66 159L50 161',G,1.3))+p('M79 160Q90 156 101 160L90 169Z',g)+diamond(90,125,8)
        case 9:
          return halo(83,113,38,76)+mountain+p('M25 243Q61 183 53 151Q46 90 82 80Q106 90 110 132L90 148L115 253Z',B,L,1.6)+p('M76 127Q82 87 105 122L89 143Z',D,G)+line('M82 87Q54 123 72 145L49 211M72 142Q88 163 78 190L70 233M57 139Q40 178 41 193',G,1)+line('M55 122L48 231',L,3.3)+p('M83 146L119 139L125 155L89 176L76 166Z',B,L)+c(126,144,6,g)+c(125,179,39,h,'none')+p('M110 164L126 151L142 164L137 193L144 198H108L115 193Z',D,L,1.4)+line('M112 165H141M115 192H137',G,1.4)+compass(126,178,12)
        case 10:
          return halo(90,144,59,80,D)+c(90,144,55,B,G,2)+c(90,144,40,D,G,1.4)+c(90,144,36,T,G,.75)+radial(8,(a,i)=>shift(line('M0 -36V-5',G,2)+(i%2?diamond(0,-47,5):star(0,-47,7))+p('M-3 -23L0 -29L3 -23L0 -17Z',g,L),90,144,1,a))+c(90,144,18,D,L,1.1)+compass(90,144,16)+crown(90,77,.76)+crescent(90,221,13,g,-67.5)
        case 11:
          return halo(90,133,44,68)+shift(sword,90,144,1.9,180)+mirror(line('M90 119L39 129L18 180H65L39 129M39 129V180',L,1.25)+p('M18 180Q42 214 65 180Z',g,L)+star(39,129,6)+c(39,129,2,D))+eye(90,115,18)
        case 12:
          return halo(90,191,30,64,g)+mirror(p('M18 244L30 79L20 52L35 62L46 37L48 61L90 65V74L47 77L37 245Z',T,L)+line('M26 210L38 89M41 70L80 69',G,1.1)+shift(leaf,38,105,.88,70)+shift(leaf,35,144,.8,52))+line('M90 60V82M85 62V79',G,2.8)+p('M81 139L83 83L94 78L98 126L112 118L67 102L69 95L130 117L103 145Z',B,L,1.6)+line('M69 95L64 101L65 92M85 86L93 84M82 90L96 88',G,2.3)+p('M78 136L54 163L79 178L91 164L106 178L129 166L104 136Z',g)+c(90,192,17,D,L,2)+line('M86 185Q91 181 94 186M90 190V187',G,1.2)+p('M73 132L107 132L112 175L90 187L68 175Z',T,L,1.4)+line('M71 143H109M76 149L89 170L104 149M80 195L84 193M96 193L100 195',G,1.25)+diamond(90,153,7)
        case 13:
          return halo(90,136,50,76)+mirror(shift(sword,90,153,1.75,137))+p('M49 131C49 71 131 71 131 131L124 152L109 160L108 179L90 186L72 179L71 160L56 152Z',g,L,1.4)+mirror(flat('M62 122Q71 116 84 128C89 142 67 149 62 134ZM71 152L80 158L76 150Z',D)+line('M75 165L90 170M77 162L78 175M83 164L84 179M90 164V179',D,1.5))+flat('M90 140L83 154L90 152L97 154Z',D)+star(90,106,10,D)+rose(90,215,.8)
        case 14:
          return halo(90,136,44,72)+p('M68 96Q146 91 93 144Q45 192 123 190C38 216 66 160 85 140Q126 100 68 96Z',g,L)+shift(cup,58,102,1.05,76)+shift(cup,122,185,1.05,15)+star(120,142,10)+star(66,141,7)+line('M66 212Q43 192 67 157M113 75Q138 98 115 124',A,1.3)+diamond(90,221,8)
        case 16:
          return halo(90,133,45,62)+mountain+shift(p('M-34 97L-26 -38H-36V-59H-20V-49H-6V-59H6V-49H20V-59H36V-38H26L34 97Z',T,L,1.55)+line('M-26 -38H26M-27 -29H27M-30 19H31M-32 52H32M-31 40H31M-15 19V40M0 40V52M15 19V40',G,1.1)+p('M-18 -6Q-10 -36 -4 -6V8H-18ZM4 -6Q10 -36 18 -6V8H4ZM-12 94V65Q0 49 12 65V94Z',D,L,1.2),84,160,1,10)+flat('M48 38L105 85L79 79L124 153L53 67L75 69Z',L)+star(84,93,17)+crown(127,91,.72)+mirror(shift(diamond(0,0,7),39,153,1,28)+shift(diamond(0,0,4),46,132,1,-15))
        case 17:
          return halo(90,117,40,76)+radial(7,a=>shift(star(0,-59,8,L,6,.23),90,117,1,a))+compass(90,117,49)+mountain+water()+star(90,212,15)
        case 18:
          return halo(90,109,39,80,D)+crescent(90,109,34,g,20)+star(101,100,11)+mountain+mirror(p('M24 225L28 149L40 116L52 149L56 225Z',T,L,1.4)+p('M24 152L40 112L56 152Z',g)+line('M40 112V97M40 164V176',G,2.4)+star(40,98,5))+water(212)+diamond(90,179,6)+diamond(90,160,3)
        case 19:
          return halo(90,126,48,80)+star(90,126,65,g,16,.7)+star(90,126,69,G,16,.58,11.25)+c(90,126,40,D,L,1.6)+c(90,126,37,g,L,1.3)+mirror(line('M61 120Q71 115 82 121M63 125Q72 132 81 125M84 140L90 141M80 147Q85 151 90 151',D,1.35))+line('M89 125L84 140',D,1.4)+star(90,108,9,D)+mirror(rose(47,202,.72)+rose(67,222,.51))+diamond(90,222,10)
        case 20:
          return halo(90,111,39,72)+feathers+c(90,99,14,g,L,1.45)+p('M53 182L77 117L103 117L127 182L90 209Z',B,L,1.2)+line('M83 121L72 182M95 121L107 181M87 134V194',G,1.2)+shift(p('M-43 -2H-9Q14 -1 35 -22L35 22Q14 1 -9 2H-43Z',g,L,1.4)+p('M-23 5H11V32L-7 41L-23 32Z',D,L)+star(-6,22,12),96,137,1.18,33)+star(89,219,12)
        case 21:
          return halo(90,137,43,76)+laurel()+c(90,137,40,T,L,1.75)+p('M90 97Q33 137 90 177Q147 137 90 97M90 97V177M50 137H130M56 116Q90 131 124 116M56 158Q90 143 124 158','none',G,1.2)+p('M28 167Q15 155 54 129Q32 146 36 156Q66 173 143 117Q153 107 125 110Q168 97 149 123Q77 180 28 167Z',g,L)+crown(90,83,.9)+star(90,228,12)
        default: return ''
      }
    }
    const minors = () => {
      const item = items[suit], k=[1,1.03,.97,rank===2||rank===7||rank===9?1.06:1.3][suit]
      const icon=(x,y,s=1,a=0)=>shift(item,x,y,s*k,a)
      if(rank===1) return halo(90,139,48)+laurel()+icon(90,139,1.5)+star(90,222,9)
      if(rank===2) return halo(90,135,49)+infinity(90,68,.88)+icon(57,141,1.01,-14)+icon(123,141,1.01,14)+crescent(90,210,14,g,-67.5)
      if(rank===3) return halo(90,143,52)+icon(90,102,.99)+icon(58,171,.93,-13)+icon(122,171,.93,13)+star(90,213,9)
      if(rank<=5) return halo(90,144,55)+mirror(icon(54,101,.86,-6)+icon(54,187,.86,6))+(rank===5?icon(90,144,.72):compass(90,144,20))
      if(rank<=7) return halo(90,144,52)+mirror(seq(3,i=>icon(49,87+i*58,.63)))+(rank===7?icon(90,144,.65):compass(90,144,16))
      if(rank<=10){
        const hand=rank===9?seq(3,i=>icon(90,84+i*60,.63)) :rank===10?seq(2,i=>icon(90,119+i*50,.54)):compass(90,144,16)
        return halo(90,145,56)+mirror(seq(rank===9?3:4,i=>icon(50,rank===9?84+i*60:71+i*49,rank===9?.63:.51)))+hand
      }
      const crest = [
        shift(p('M-25 23L6 -8Q7 -25 26 -29L23 -13L17 -10L21 -10Q15 4 -6 6Z',g,L)+line('M-12 10L21 -21',D,1.2),90,80,1.07)+star(69,73,5),
        shift(p('M-26 17Q-27 -17 -7 -23Q-1 -38 17 -32Q34 -29 30 -2Q26 -22 15 -15Q27 2 21 21L2 10L-17 23L-15 4H-28Z',g,L)+p('M-24 -7H-2L-13 6H-24Z',D,D)+line('M-6 -23L17 -14M-8 10L-8 16M-2 4L-2 10M3 2V7',D,1.5),90,87,.98),
        crescent(90,83,24,g,-67.5)+star(90,77,12)+mirror(star(55,87,7)),
        crown(90,103,1.36)
      ][rank-11]
      return halo(90,153,46,72)+laurel()+crest+icon(90,160,1.19)+diamond(90,226,7)
    }
    const face = () => {
      const name = title.toUpperCase()
      const mark=m||rank<11?numerals[m?idx:rank]:''
      return '<g clip-path="url(#'+u+'window)">'+grain(125,17,42,146,202)+(m?majors():minors())+'</g>'+
        '<rect x="16" y="41" width="148" height="205" rx="39" fill="none" stroke="'+g+'" stroke-width=".95"/>'+
        mirror(line('M16 94V69Q19 41 54 41M16 195V222Q19 246 54 246M31 29H65M28 255H77',G,.7)+diamond(65,29,2.8)+diamond(31,29,2.1)+diamond(77,255,2.7)+diamond(28,255,2.1))+
        (mark?text(mark,33,13,.85):star(90,28,8,L,6))+
        star(90,255,7,L)+text(name,274,name.length>16?9.2:name.length>14?9.8:name.length>12?10.6:12.3,name.length>14?.32:.64)
    }
    return '<svg class="tarot-art" xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 180 300" preserveAspectRatio="xMidYMid meet" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="'+title+'">'+defs+'<rect width="180" height="300" rx="12" fill="'+b+'"/>'+(back?backArt():face())+frame+'</svg>'
  }
})()
