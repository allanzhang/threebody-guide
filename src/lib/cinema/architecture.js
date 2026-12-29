import * as T from 'three';
import {add,group,batches,lit,beam,plated,color,rng,halo,amber,mesh} from './props.js';
import {brick,timber,offices} from './surfaces.js';

// Construct many separately sized members in the local space of one building.
export function members(parent,material){
 const items=[];
 function box(x,y,z,w,h,d,rx=0,ry=0,rz=0,tone){
   items.push([x,y,z,w,h,d,rx,ry,rz,tone]);
 }
 box.finish=()=>batches(parent,new T.BoxGeometry(),material,items.length,(o,i)=>{
   const [x,y,z,w,h,d,rx,ry,rz,tone]=items[i];
   o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(w,h,d);
   return tone??0xffffff;
 });
 return box;
}
export function relief(tone,map=brick,bump=.018){
 const mat=lit(tone,0x3d312b,11);
 mat.bumpMap=mat.map=map();mat.bumpScale=bump;
 return mat;
}

export function station(parent){
 const masonry=members(parent,relief(0x94675a)),metal=members(parent,plated(0x555461));
 const snow=members(parent,lit(0xccd5e6,0x70605a,16));
 const glass=members(parent,beam(0xffab57,2.34)),rand=rng(455);
 for(const x of [-3.33,2.97]){
   masonry(x,-1.96,-.76,1.88,.82,1.28);
   masonry(x+.55,-1.43,-.84,.21,.44,.23);
   metal(x+.55,-1.21,-.84,.26,.04,.27);
   metal(x,-1.548,-.76,2,.06,1.4);
   snow(x,-1.507,-.76,2.01,.032,1.42);
   for(let i=0;i<8;i++){
     const px=x+.22*(i-3.5);
     for(let j=0;j<2;j++){
       if(i===4&&j===1)continue;
       const y=-1.743-.284*j;
       metal(px,y,-.119,.166,.189,.016);
       glass(px,y,-.109,.132,.147,.01,0,0,0,color(0xffffff,rand()>.19?.48+.66*rand():.016));
       metal(px,y,-.098,.012,.157,.01);
       metal(px,y+.027,-.098,.146,.011,.01);
       snow(px,y-.088,-.088,.19,.019,.074);
     }
   }
   for(const side of [-1,1])for(let j=0;j<4;j++){
     const z=-.35-j*.267;
     glass(x+side*.943,-1.76,z,.019,.154,.149);
     metal(x+side*.96,-1.76,z,.022,.162,.012);
   }
   for(let i=0;i<4;i++)snow(x+.12,-2.208-i*.048,.013+i*.088,.38,.053,.22);
   metal(x+.12,-2.062,-.09,.23,.36,.079);
   snow(x+.12,-1.865,.016,.37,.035,.28);
   halo(parent,amber,.71,.86,x+.12,-1.926,.04);
   for(let k=0;k<15;k++)metal(x+.975,-2.25+.071*k,-.244,.086,.009,.134);
   for(const z of [-.31,-.18])metal(x+1.012,-1.795,z,.012,1.031,.012);
   for(let i=0;i<6;i++)metal(x-.86+i*.351,-1.421,-.128,.017,.17,.017);
   metal(x,-1.337,-.128,1.81,.016,.016);
 }
 // Snow-covered concrete steps and the safety fence along the service road.
 for(const sign of [-1,1]){
   const x=sign*1.91;
   for(let i=0;i<16;i++)metal(x,-2.175,.41+.31*i,.029,.376,.029);
   for(const y of [-2.013,-2.153])metal(x,y,2.74,.021,.019,4.72);
   snow(x,-2,2.74,.027,.013,4.72);
 }
 for(let i=0;i<10;i++)masonry(0,-2.055-i*.039,1.31+i*.119,.77,.047,.147);
 metal.finish();snow.finish();masonry.finish();glass.finish();
}

// Atlas coordinates stay on the sides of the towers. The flat roofs remain solid.
export function curtainWall(geo,columns,rows){
 const {uv,normal}=geo.attributes;
 for(let i=0;i<uv.count;i++){
   if(Math.abs(normal.getY(i))>.91)uv.setXY(i,.001,.009);
   else uv.setXY(i,uv.getX(i)*columns/16,uv.getY(i)*rows/8);
 }
 return geo;
}
export function windows(power=1){
 const m=lit(0x58677e,0xabbed7,45,0xfff5ec);
 m.map=m.emissiveMap=m.specularMap=offices();
 m.emissiveIntensity=power;
 return m;
}

export function cottage(field){
 const house=group(field,.84,-.62,-.73),rand=rng(672);
 const siding=members(house,relief(0xe2b978,timber,.009));
 const trim=members(house,relief(0x7b4123,timber,.006));
 const base=members(house,relief(0xb38b68));
 const slate=members(house,relief(0xa64828,timber,.013));
 const lights=members(house,beam(0xffbb60,2.68));
 base(0,-.048,0,1.21,.217,.847);
 siding(0,.321,0,1.17,.539,.79);
 // The triangle under each roof pitch closes the gap above the walls.
 const end=new T.BufferGeometry();
 end.setAttribute('position',new T.Float32BufferAttribute([0,.573,.398,0,.573,-.398,0,.904,0],3));
 end.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));end.computeVertexNormals();
 for(const s of [-1,1]){
   mesh(house,end,relief(0xe2b978,timber),s*.584);
   const pitch=s*.657;
   slate(0,.726,s*.241,1.35,.052,.621,pitch);
   trim(0,.554,s*.452,1.363,.064,.058);
   for(let i=-16;i<=16;i++)slate(i*.041,.749,s*.257,.012,.023,.623,pitch);
   for(const side of [-1,1]){
     trim(side*.665,.735,s*.247,.047,.071,.647,pitch);
     trim(side*.569,.332,s*.392,.046,.579,.046);
   }
   const x=.345*s;
   lights(x,.333,.404,.192,.236,.015);
   for(const d of [-1,0,1]){
     trim(x+d*.101,.332,.414,d?.021:.009,.261,.022);
     trim(x,.332+d*.126,.419,.224,d?.026:.009,.025);
   }
   trim(x,.189,.448,.247,.028,.097);
   for(let j=0;j<4;j++){
     lights(s*.591,.326,(j-1.5)*.071,.012,.194,.057);
   }
   trim(s*.598,.216,0,.031,.019,.316);
   trim(s*.598,.436,0,.031,.019,.316);
   for(const z of [.421,.635])trim(s*.163,.285,z,.034,.489,.034);
   trim(s*.163,.501,.529,.038,.044,.262,.235);
 }
 trim(0,.931,0,1.391,.051,.049);
 base(.36,.815,-.11,.149,.486,.146);
 base(.36,1.059,-.11,.185,.044,.174);
 trim(0,.29,.413,.218,.487,.018);
 lights(0,.394,.429,.127,.132,.014);
 trim(0,.394,.44,.013,.142,.022);
 trim(0,.394,.44,.147,.013,.022);
 lights(.077,.225,.449,.014,.016,.028);
 slate(0,.525,.551,.473,.031,.354,.23);
 for(let j=0;j<3;j++)base(0,.029-j*.054,.542+.103*j,.42,.067,.33);
 for(let j=0;j<11;j++)base(-.061*j,-.113,.98+.184*j,.302,.029,.136,0,.28);
 halo(house,amber,1.56,.69,0,.31,.483);
 add(house,new T.PointLight(0xff9f3d,.78,1.54,1.8),0,.44,.559);
 const fence=members(field,relief(0xbc8248,timber));
 for(let i=0;i<=22;i++)fence(i*.245-2.69,-.559,-2.011,.032,.39,.035);
 for(const y of [-.549,-.425]){
   fence(0,y,-1.996,5.41,.032,.019);
   for(const s of [-1,1])fence(s*2.71,y,0,.021,.032,4.071);
 }
 for(const s of [-1,1])for(let i=0;i<18;i++)fence(s*2.71,-.559,-1.98+i*.236,.037,.39,.033);
 fence.finish();base.finish();siding.finish();trim.finish();slate.finish();lights.finish();
 const channel=members(field,lit(0x29494f,0xf9cc9d,49,0x082b3c));
 channel(-.41,-.732,0,.126,.028,4.315);
 for(let i=0;i<19;i++)channel(-.41,-.715,rand()*4-2,.079,.006,.011,0,.06*i);
 channel.finish();
}
