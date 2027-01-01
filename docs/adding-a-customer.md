# How to add a customer

There are three customers to pick from: `beach`, `tank` and `buzz` (black T-shirt, neck tattoos). Three more are finished but not on the list: `suit`, `napoli` and `stone` (brown hair, Stone Island, the dog). To bring one back, add his line to `site/choose.js`. The game loads only the one that is picked, by importing `site/clients/<id>.js`.

## The file `clients/<id>.js`
```js
import {person} from '../people.js';
export async function make(){
  const p=await person('suit',{hi:true,opacity:true,model:'customer',shape:(x,y,z)=>[0,0,0],tune:(m,part)=>{}});
  // hair, clothes, jewellery: put on here, while he still stands in the pose he was modelled in
  return p;
}
/* optional: how he moves, if not like the others. walk = [clip in models/, metres per second at normal speed] */
export const moves={idle:'m_idle_neutral_02',walk:['m_walk_cool_01',1.05],barefoot:false,dog:false};
```
- `make()` returns what `person()` gives back. It may be called again later (another round), so keep no state outside it.
- Do NOT load clips, place him, add him to the scene, or add listeners. The game does all of that.
- `dog:true` is for `stone` only: the game then fetches the dog and the lead.
- Do not import world.js or game.js.

## person() in people.js
- `person(k,...)`: k names the pictures: `tex/<k>_body.jpg`, `<k>_head.jpg`, `<k>_body_n.jpg` and `<k>_head_n.jpg` (with hi), `<k>_opacity.webp` (with opacity).
- `model:'customer'`: which .glb to wear those pictures. Reuse an existing body if you can.
- `shape(x,y,z)=>[dx,dy,dz]`: moves points of the resting body, in metres (face and body shape).
- `tune(material,part,root)`: last word on each surface; part is 'head', 'body' or 'opacity'. If you set onBeforeCompile, also set customProgramCacheKey.

## What the game needs from him
1. Same skeleton and scale as customer.glb (Bip01 bones, .01, about 1.75 to 1.85 m). Hands reach for cups in world space.
2. `p.heads`: everything that must vanish when the camera is in his head: head, hair, glasses, eyelashes. Push your extras in. Clothes and a chain below the collarbone stay visible.
3. Looking down in first person he sees his own chest, arms and legs, so no holes there. A collar or chain may not fill the view. `p.fp.value` is 1 in first person if you need it.
4. Things fixed to a bone: `p.add(o);p.pin('Head',o)`. Cloth: SkinnedMesh on the same bones, `frustumCulled=false`, cast and receive shadow.
5. He walks, sits on a chair, drinks with the right hand, eats with the left. Check all of these for cloth going through the body.
6. Material names: keep 'head', 'body', 'opacity' in them. Hair made of ribbons: name the mesh 'hair'.

## Light enough for a laptop
New downloads under about 3 MB per client, pictures at most 2048 px, about 40,000 triangles, under 10 draw calls, no per-pixel noise (draw it into a picture once).

## Files and names
All new files start with the id: `tex/suit_*.jpg`, `models/suit_*.glb`, `clients/suit*.js`. Invented faces only.
Then add him to the list in `site/choose.js`, with a picture in `site/tex/clients/`.
