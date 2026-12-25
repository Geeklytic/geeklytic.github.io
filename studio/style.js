export const css = `
:root{color-scheme:dark;--bg:oklch(0.16 0.028 255);--deep:oklch(0.135 0.028 255);--card:oklch(0.2 0.028 254);--lift:oklch(0.245 0.03 254);--ink:oklch(0.95 0.01 245);--soft:oklch(0.75 0.024 250);--line:oklch(0.31 0.025 254);--go:oklch(0.79 0.139 180);--warn:oklch(0.83 0.13 80);--bad:oklch(0.77 0.14 25);--info:oklch(0.78 0.1 245)}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,"Noto Sans Devanagari",sans-serif}
p,h1,h2,h3,ol,ul,dl,dd{margin:0;padding:0}ul,ol{list-style:none}
h1{font-size:20px;font-weight:650}h2{font-size:16px;font-weight:650}h3{font-size:14px;font-weight:650;margin:22px 0 8px}
.soft{color:var(--soft)}.num{font-variant-numeric:tabular-nums;text-align:right}
button,.pick,input,textarea,select{font:inherit;color:inherit;min-height:42px;border-radius:7px;border:1px solid var(--line);background:var(--lift);padding:7px 13px}
input,textarea,select{width:100%;background:var(--deep);font-size:16px}textarea{min-height:84px;resize:vertical;line-height:1.5}
button,.pick{cursor:pointer;white-space:nowrap}button:hover,.pick:hover{border-color:var(--soft)}
.pick{display:inline-flex;align-items:center;justify-content:center;position:relative}.pick input{position:absolute;opacity:0;inset:0;min-height:0;padding:0;cursor:pointer}
.main{background:var(--go);color:oklch(0.18 0.035 225);border-color:var(--go);font-weight:650}
.plain{background:none;border-color:transparent}.danger{color:var(--bad)}
:focus-visible,.pick:focus-within{outline:2px solid var(--go);outline-offset:2px}
main:focus-visible{outline:0}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.shell{display:grid;grid-template-columns:216px minmax(0,1fr);min-height:100vh}
aside{background:var(--deep);border-right:1px solid var(--line);position:sticky;top:0;height:100vh;height:100dvh;display:flex;flex-direction:column;padding:16px 10px;overflow-y:auto}
.brand{font-size:18px;padding:2px 12px 18px}.brand b{color:var(--go)}
nav a{display:flex;align-items:center;gap:11px;min-height:42px;padding:0 12px;border-radius:7px;color:var(--soft);text-decoration:none}
nav a:hover{color:var(--ink);background:var(--card)}nav a[aria-current]{background:var(--lift);color:var(--ink);font-weight:600}
nav svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}nav a[aria-current] svg{color:var(--go)}
nav .n{margin-left:auto;font-size:13px;font-variant-numeric:tabular-nums}.foot{margin-top:auto;padding-top:16px}.foot .pick{width:100%}
.bar{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);display:flex;align-items:center;gap:12px;padding:10px 24px;min-height:63px}
.tools{margin-left:auto;display:flex;gap:8px;align-items:center}.tools select{width:auto}#menu{display:none}
main{padding:22px 24px 80px;outline:0;max-width:1280px}
.tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-bottom:20px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:9px;padding:13px 15px;text-align:left;white-space:normal;color:inherit;display:block;width:100%;height:100%}
.tile b{display:block;font-size:25px;line-height:1.25;font-weight:650;font-variant-numeric:tabular-nums}.tile span{color:var(--soft);font-size:14px;display:block}
.cols{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:20px;align-items:start}
.box{background:var(--card);border:1px solid var(--line);border-radius:9px;overflow:hidden}.box+.box{margin-top:20px}
.box>header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 16px;border-bottom:1px solid var(--line)}
.item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;width:100%;text-align:left;border:0;border-radius:0;background:none;padding:11px 16px;white-space:normal;min-height:52px}
.item:hover{background:var(--lift)}.item:focus-visible{outline-offset:-2px}li+li>.item,.item+.item{border-top:1px solid var(--line)}
.item small{color:var(--soft);font-size:14px}.item.timed{grid-template-columns:74px minmax(0,1fr) auto}.empty{padding:16px;color:var(--soft)}
.tag{display:inline-block;font-size:13px;line-height:1.35;border-radius:5px;padding:3px 8px;white-space:nowrap;background:var(--lift);color:var(--soft);font-weight:550}
.tag.go{color:var(--go);background:oklch(0.79 0.139 180/.13)}.tag.warn{color:var(--warn);background:oklch(0.83 0.13 80/.13)}.tag.bad{color:var(--bad);background:oklch(0.77 0.14 25/.14)}.tag.info{color:var(--info);background:oklch(0.78 0.1 245/.14)}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%}th{font-weight:600;color:var(--soft);font-size:14px;text-align:left;white-space:nowrap}th.num{text-align:right}
th,td{padding:10px 14px;border-bottom:1px solid var(--line);vertical-align:middle}tr:last-child td{border-bottom:0}tbody tr{cursor:pointer}tbody tr:hover{background:var(--lift)}
td button.link{all:unset;cursor:pointer;font-weight:600;overflow-wrap:anywhere}td button.link:focus-visible{outline:2px solid var(--go);outline-offset:3px;border-radius:3px}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}.filters input{flex:1 1 200px;max-width:340px}.filters select{width:auto;flex:0 1 auto}
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid var(--line);border-radius:9px;overflow:hidden;background:var(--line);gap:1px}
.cal>.dow{background:var(--deep);padding:7px 10px;color:var(--soft);font-size:14px}.day{background:var(--card);min-height:128px;padding:7px}
.day>p{font-size:14px;color:var(--soft);padding:0 3px 5px}.day.now>p{color:var(--go);font-weight:650}.day.past{background:var(--bg)}
.slot{display:block;width:100%;text-align:left;white-space:normal;min-height:46px;padding:5px 8px;font-size:13px;line-height:1.35;margin-bottom:5px;border-radius:5px;overflow-wrap:anywhere}
.slot span{display:block;color:var(--soft)}.slot.go span{color:var(--go)}.slot.warn span{color:var(--warn)}.slot.bad span{color:var(--bad)}.slot.info span{color:var(--info)}
.slot.free{background:none;border-style:dashed;color:var(--soft)}
dialog{margin:0 0 0 auto;width:min(560px,100%);max-width:none;height:100vh;height:100dvh;max-height:none;border:0;border-left:1px solid var(--line);background:var(--bg);color:inherit;padding:0}
dialog::backdrop{background:oklch(0.08 0.02 255/.65)}
.ph{position:sticky;top:0;z-index:1;background:var(--bg);display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 20px;border-bottom:1px solid var(--line)}.pb{padding:16px 20px 60px}
.form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.form label{display:grid;gap:4px;font-size:14px;color:var(--soft);align-content:start}.form label>*{color:var(--ink)}.form .wide{grid-column:1/-1}
.end{display:flex;gap:8px;margin-top:16px}.end .danger{margin-left:auto}
.scenes{display:grid;gap:14px}.scenes li{display:grid;grid-template-columns:112px 1fr;gap:14px}.scenes.words li{grid-template-columns:1fr}
.still{width:112px;aspect-ratio:9/16;border-radius:6px;background-color:var(--card);background-repeat:no-repeat}
.who{font-weight:600;color:var(--go)}.who[data-w=S]{color:var(--warn)}.line{font-size:17px}
video{display:block;width:min(100%,270px);aspect-ratio:9/16;background:#000;border-radius:8px;margin-bottom:10px}
.pre{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--card);padding:11px 13px;border-radius:7px;margin-bottom:8px}code{overflow-wrap:anywhere}a{color:var(--go)}
#said{position:fixed;right:20px;bottom:20px;max-width:min(420px,calc(100% - 32px));background:var(--ink);color:var(--deep);padding:10px 15px;border-radius:8px;z-index:9}#said:empty{display:none}
.gate{display:grid;place-items:center;min-height:100vh;padding:16px}.login{width:min(360px,100%);display:grid;gap:14px}.login label{display:grid;gap:4px}
@media(max-width:1080px){.tiles{grid-template-columns:repeat(3,minmax(0,1fr))}.cols{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){.shell{grid-template-columns:minmax(0,1fr)}#menu{display:block}.bar{padding:9px 14px}main{padding:16px 14px 80px}
aside{position:fixed;z-index:5;width:250px;transform:translateX(-101%);visibility:hidden;transition:transform .18s,visibility .18s}aside.open{transform:none;visibility:visible;box-shadow:0 0 0 100vmax oklch(0.08 0.02 255/.65)}
.tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.tiles li:last-child:nth-child(odd){grid-column:1/-1}.cal{grid-template-columns:minmax(0,1fr)}.cal>.dow,.day.blank{display:none}.day{min-height:0;padding:10px}.day>p{font-weight:600}
.stack thead{display:none}.stack tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;padding:11px 14px;border-bottom:1px solid var(--line)}.stack td{border:0;padding:0}.stack td.hide{display:none}.stack td:first-child{grid-column:1/-1}.stack td.num{text-align:left}
.form{grid-template-columns:minmax(0,1fr)}.ph,.pb{padding-inline:16px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;
