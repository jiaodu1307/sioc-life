export const captions={
    'inside-a':['朝门口','独卫','朝窗边'],
    'inside-b':['朝窗边'],
    'inside-c':['床桌','上下铺','储物柜','床架'],
    'outside-d':['靠窗床位'],
    'outside-e':['书桌','角窗'],
    'outside-f':['盥洗区','床铺','上铺'],
    'outside-g':['双门洞','转角台面','卫生间','空房','上下铺','双人书桌','衣柜内部']
};
// Retain the camera framing even if the original and thumbnail are offline.
export const proportions={
    'inside-a':[16/9,9/16,9/16], 'inside-c':[3/4], 'outside-d':[16/9],
    'outside-g':[1.48,1.48,.674,1.48,4/3,4/3,3/4]
};

export const preview=url=>url.replace('/images/dorms/','/images/宿舍/')
    .replace('/images/','/images/thumbs/').replace(/\.jpe?g$/i,'.webp');

// The first four Lingang images document a sample unit, not a verified part
// of the occupied bedroom. Keep them in the housing guide only.
export function interiorPhotos(place,entries) {
    if (place.activities) return place.activities;
    const entry=entries.find(item=>item.id===place.room);
    const first=entry.id==='outside-g' ? entry.coverPhoto-1 : 0;
    return entry.images.map((url,photo)=>({
        url,photo,label:captions[entry.id][photo],ratio:proportions[entry.id]?.[photo]
    })).slice(first);
}
