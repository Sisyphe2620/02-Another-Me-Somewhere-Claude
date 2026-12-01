// Another Me Somewhere · 列车数据：车厢尺寸、挂钩、开口、轮子和默认家具摆放。
// 坐标单位都是车厢图片自身的像素（assets/train/*.webp）。
// shell: 图片尺寸、底架下沿 bottom、左右挂钩 hookL/hookR；由 assets/train/train.json 生成。
// opening: 剖开的室内开口 [x0,y0,x1,y1]，家具只在这个范围内显示。
// cargo: 平板货车上的货物 [名称, 图片, 左边 x, 底边 y, 宽度]。
// wall: 可替换的背景墙 [文件名, x0, y0, x1, y1]，贴在后墙位置，盖住原来的墙面和窗户。
// items: 默认家具 [文件名, 左边 x, 底边 y]；pets: 宠物 [种类, 动作, 左边 x, 底边 y, 缩放]。
const TRAIN_SHELLS={"locomotive":{"w":798,"h":471,"bottom":455.7,"hookL":[13.1,328.5],"hookR":[783.9,406.6]},"entertainment":{"w":817,"h":536,"bottom":511.2,"hookL":[13.9,458.9],"hookR":[802.9,460.4]},"living":{"w":816,"h":484,"bottom":457.9,"hookL":[2.3,406.3],"hookR":[802.3,406.9]},"bedroom":{"w":815,"h":486,"bottom":463.4,"hookL":[12.3,414.0],"hookR":[802.9,414.3]},"postal":{"w":813,"h":503,"bottom":477.7,"hookL":[11.7,431.6],"hookR":[801.2,430.4]},"observation":{"w":807,"h":422,"bottom":405.4,"hookL":[10.2,358.5],"hookR":[802.2,359.0]},"cafe":{"w":815,"h":518,"bottom":492.5,"hookL":[12.8,445.4],"hookR":[802.4,446.6]},"greenhouse":{"w":821,"h":459,"bottom":431.5,"hookL":[15.7,384.3],"hookR":[805.4,384.6]},"lab":{"w":812,"h":499,"bottom":476.1,"hookL":[12.2,409.7],"hookR":[790.3,409.7]},"flatbed":{"w":649,"h":128,"bottom":110.2,"hookL":[7.8,72.7],"hookR":[641.0,73.0]}};

// 挂车顺序（开发阶段全部挂上）。unlock: start 初始 / coins 后期金币解锁。
const TRAIN_ORDER=['locomotive','bedroom','living','postal','observation','cafe','greenhouse','lab','entertainment','flatbed'];

const TRAIN_CARS={
 locomotive:{name:'火车头',unlock:'start',
  wheels:[[.40,78,'big'],[.62,78,'big'],[.19,46,'small']],chimney:[190,22],rod:[0,1]},
 flatbed:{name:'平板货车',unlock:'start',wheels:[[.2,34,'small'],[.8,34,'small']],
  cargo:[['clock','train/nixie-clock.webp',20,56,610]]},
 bedroom:{name:'卧室',unlock:'start',opening:[145,125,665,380],
  items:[['rug',330,380],['curtains',316,262],['picture',545,245],['bookshelf',160,372],['plant',255,374],['bed',345,372],['nightstand',575,370]]},
 living:{name:'起居室',unlock:'start',opening:[139,125,674,402],
  items:[['rug',250,411],['floor-lamp',145,399],['sofa',210,391],['armchair',470,397],['cat-tree',585,399],['coffee-table',330,413],['pet-bowls',160,410],['pet-bed',560,406]],
  pets:[['cat','sleep',572,398,.38],['dog','lie',420,412,.38]]},
 postal:{name:'邮政车厢',unlock:'start',opening:[125,145,675,395],
  items:[['stamp-board',565,300],['sorting-cabinet',140,386],['desk',395,386],['stool',352,390],['parcels',600,392],['mail-sack',132,398]]},
 observation:{name:'观景车厢',unlock:'start',opening:[130,92,690,340],
  items:[['floor-lamp',140,334],['plant',210,334],['sofa',250,334],['tea-table',470,336],['telescope',572,334]]},
 cafe:{name:'咖啡车厢',unlock:'start',opening:[125,137,680,414],wall:['cafe-shelves',190,191,619,369],
  items:[['string-lights',265,200],['counter',135,406],['cake-display',325,410],['chair-left',470,406],['table',520,406],['chair-right',600,406]]},
 greenhouse:{name:'温室',unlock:'coins',opening:[148,125,680,345],
  items:[['hanging-basket',400,278],['plant-stand',155,338],['herb-planter',330,342],['veg-crate',470,344],['hydrangea',560,340]]},
 lab:{name:'实验室',unlock:'coins',opening:[144,180,674,400],
  items:[['workbench',150,392],['capsule-dome',392,392],['brass-machine',480,392],['stool',615,398]]},
 entertainment:{name:'娱乐室',unlock:'start',opening:[140,112,680,432],
  items:[['marquee-sign',515,232],['arcade',150,424],['tv-cart',265,424],['claw-machine',375,424],['library-shelf',480,424],['cushion-pile',300,438]]}
};
