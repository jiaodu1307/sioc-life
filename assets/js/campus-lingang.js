// The March sign supplies the plan. Autumn views supplement the facades and
// the outdoor spaces around buildings 2–4. Dimensions remain illustrative.

// IMG_20260306_115311. The pale name wall is to the left when facing in.
// At campus scale the blue lettering reads as three strokes.
export function lingangGate({box,polygon}, x, y) {
    box(x-14,y,14,1.4,.17,5.7,'d8d9d3','f8f6ec');
    box(x-22,y,1.1,1.4,.17,5.7,'d8d9d3','f8f6ec');
    const face=y+.81;
    const blue='185881';
    polygon([[x-18.4,face,4.98],[x-19.2,face,3.75],[x-17.6,face,3.75]],blue);
    for (const [u,w,z,h] of [[-13,6.4,4.04,.51],[-14,10.1,2.88,.52],[-14,9.4,1.97,.26]]) {
        polygon([[x+u-w/2,face,z],[x+u+w/2,face,z],[x+u+w/2,face,z+h],[x+u-w/2,face,z+h]],blue);
    }
    box(x-14.5,y+1.45,15.7,1.35,.17,.9,'456e54','709461');
    box(x+10.5,y-1,6,4,.17,3.45,'626667','636b70');
    box(x+10.5,y-1,6.08,4.08,1.3,1.95,'395969');
    box(x+10.5,y-1,8,5.4,3.62,.47,'583b37','af5b4b');
    // Three flagpoles on the island behind the entrance (IMG_20261022_113428).
    box(x,y-16,15,5,.18,.55,'688562','71995c');
    box(x,y-15,12,2.2,.72,1.2,'d3d3c9','fff9e9');
    for (const offset of [-4,0,4]) {
        box(x+offset,y-15.4,.31,.31,1.92,offset ? 11 : 13,'bdcbd3');
    }
}

// IMG_20261010_111129, looking north. The court outlines indicate the type
// of activity, not surveyed boundaries, court counts or bookable slots.
export function lingangSports({box,tile,oval,polygon}) {
    const line='ffffec', rail='386762';
    // Footpaths and grass between the tower and the playing fields.
    tile(-65,-56,34,32,.28,'a9c775');
    tile(-102,-76,35,18,.28,'a9c775');
    tile(-82,-71,73,2,.3,'eee9d7');
    tile(-83,-98,2,52,.3,'eee9d7');
    tile(-65,-36,29,2,.3,'eee9d7');
    // Football pitch and alternating grass strips.
    const x=-65, y=-101;
    tile(x,y,31,48,.3,'387856');
    for(let i=0;i<10;i++) tile(x,y-19.8+i*4.4,27,4.4,.32,i%2 ? '529853' : '6eae66');
    for(const s of [-1,1]) {
        tile(x+s*13.5,y,.38,44,.35,line);
        tile(x,y+s*22,27.3,.38,.35,line);
        tile(x,y+s*15,16,.38,.35,line);
        for(const side of [-1,1]) {
            tile(x+side*8,y+s*18.5,.38,7,.35,line);
            box(x+side*3,y+s*22,.38,.38,.35,2.9,line);
        }
        box(x,y+s*22,6.35,.38,3.25,.4,line);
    }
    for(let i=0;i<24;i++) {
        const vertex=(j,r)=>[x+r*Math.cos(j*Math.PI/12),y+r*Math.sin(j*Math.PI/12),.36];
        polygon([vertex(i,4.6),vertex(i+1,4.6),vertex(i+1,4.2),vertex(i,4.2)],line);
    }
    tile(x,y,27,.36,.37,line);
    // Blue playing surface and hoops left of the pitch.
    tile(-101,y,34,34,.3,'4089b6');
    for(const u of [-109,-93]) {
        tile(u,y,14,28,.32,'599dd5');
        for (const s of [-1,1]) {
            tile(u+s*7,y,.32,28,.34,line);
            tile(u,y+s*14,14,.32,.34,line);
            tile(u,y+s*11.3,5.5,5,.35,'b7d659');
            box(u,y+s*14.7,.45,.45,.35,3.35,'235884');
            box(u,y+s*14.25,2.5,.37,3.4,1.5,'d6f0f2');
            oval(u,y+s*13.7,.61,.61,3.58,'d75538');
        }
        tile(u,y,14,.32,.36,line);
        oval(u,y,2.5,2.5,.37,line);
        oval(u,y,2.1,2.1,.38,'319bd1');
    }
    for(const [u,width,span] of [[-101,34,34],[x,31,48]]) {
        for(const s of [-1,1]) {
            const edge=u+s*width/2;
            box(edge,y,.22,span,3.85,.23,rail);
            for(let i=0;i<=6;i++) box(edge,y+span*(i/6-.5),.3,.3,.35,3.5,rail);
        }
    }
    // Small cluster of faceted shade roofs south of the lawn.
    tile(-75,-29,21,13,.3,'a8ac9d');
    for(const [u,v] of [[-80,-31],[-70,-31],[-75,-25]]) {
        box(u,v,.47,.47,.31,5.1,'eff2eb');
        const point=i=>[u+5*Math.cos(i*Math.PI/3),v+4*Math.sin(i*Math.PI/3),4.55];
        for(let i=0;i<6;i++) polygon([point(i),point(i+1),[u,v,5.45]],i%2 ? 'daedec' : 'a7c5c9');
    }
}

// Return true only when we have drawn the whole block, including the roof.
export function detailLingang({box, tile, polygon}, block) {
    if (!block) {
        // Small freestanding map beside the L-shaped block, at the sign's red pin.
        box(-34,104,3.4,.7,.2,5.2,'ece9dc','ffffff');
        box(-34,104.39,2.8,.1,2,2.7,'83969d');
        box(-34,104.42,2.9,.1,4.95,.18,'385459');
        // The bands on the central axis refer to the plan only.
        for (let i=0;i<5;i++) {
            for (const side of [-1,1]) tile(7.5+side*13,-33+i*2,7.5,1,.18,'d2c6ae');
        }
        return false;
    }

    const [id,x,y,width,depth,floors] = block;
    if (id<1 || id>5) return false;
    const high = id===3 || id===4;
    const dining = id===2;
    const brick = id===4 ? 'cd6752' : high ? 'b8574b' : dining ? 'e37840' : 'cd6851';
    const dark = '46575e';
    const floor = 4.15;
    const base = .26;
    const h = base+floors*floor;
    const front=y+depth/2;
    const left=x-width/2, right=x+width/2;
    box(x,y,width,depth,base,h-base,brick,'e48b69');

    // Each panel lies in local wall coordinates. Use two triangles for a
    // continuous line of glazing rather than one solid per individual pane.
    for (const axis of [0,1]) for (const side of [-1,1]) {
        const span=axis ? depth : width;
        const edge=axis ? x+side*width/2 : y+side*depth/2;
        const shade=axis ? .91-.09*side : .87+.13*side;
        function panel(a,b,z0,z1,colour,offset=.1) {
            const q=edge+side*offset;
            const point=(u,z)=>axis ? [q,y+u,z] : [x+u,q,z];
            polygon([point(a,z0),point(b,z0),point(b,z1),point(a,z1)],colour,shade);
        }
        const half=span/2;
        if (id===4) {
            // Five groups of grey infill. Double-storey red crosspieces
            // alternate between neighbouring bays in the October photo.
            if (!axis) {
                const step=(span-.8)/5;
                for(let i=0;i<5;i++) {
                    const u=(i-2)*step, r=step*.4;
                    panel(u-r,u+r,base,h-(i%2 ? 1.4 : .5),'a8b1b5');
                    for(let j=0;j<floors;j++) {
                        const z=base+j*floor;
                        panel(u-r,u+r,z+.64,z+3.05,'45545b',.17);
                        if ((i+j)%2===0 && j) panel(u-r,u+r,z-.84,z+.55,brick,.24);
                    }
                    for(const s of [-1,1]) panel(u+s*r/3-.15,u+s*r/3+.15,base,h-1.6,'a8b1b5',.22);
                }
                if (side===1) {
                    box(x,front+.4,6.5,1.1,base,3.7,'34535a');
                    box(x,front+1,7,2.3,3.95,.33,'707a7a','e8e8dd');
                    box(x,front+1.9,8,3.1,base,.36,'a8b3b4','deddd6');
                }
            } else {
                for(let j=0;j<floors;j++) {
                    const z=base+j*floor;
                    panel(-2.1,.36,z+.27,z+3.71,'415563');
                    panel(-half,-half+1.25,z+.27,z+3.71,'485657');
                    if(j%2===1) panel(-half,.55,z-.12,z+.23,'efd4ba',.17);
                    else panel(-2.1,.36,z+3.4,z+4.6,'d1d7d5',.17);
                }
                if (side===1) {
                    // White numeral on the east end, towards the grass.
                    panel(3.5,4.03,11.1,14.3,'fff9e8');
                    panel(3.5,6.12,11,11.57,'fff9e8');
                    panel(5.22,5.8,9.86,14.42,'fff9e8');
                }
            }
            continue;
        }
        if (id===3) {
            // Deep red end walls, narrow vertical lights and stacked balcony bays.
            const a=1-half,b=half-1;
            for (let i=0;i<floors;i++) {
                const z=base+i*floor;
                if (axis) {
                    panel(-2.8,-1.5,z+.25,z+3.7,'87a8b3');
                    panel(1.45,half-1.3,z+1.6,z+3.2,'354553');
                    panel(1.45,half-1.3,z+2.35,z+3.2,'a5bcc2',.16);
                    if(i%2===1) panel(-half,half,z+.62,z+1.02,'f5dfc9');
                } else {
                    panel(a,b,z+.18,z+3.82,dark);
                    panel(a,b,z+1.67,z+3.3,i%3 ? '7998a5' : '87acb2',.17);
                    panel(a,b,z+.74,z+1.05,'d7cdc2',.26);
                    panel(a,b,z+3.5,z+4.13,i%2 ? 'db7358' : '59626a',.24);
                }
            }
            if (!axis) {
                const bays=Math.round((span-2)/4);
                for (let i=0;i<=bays;i++) {
                    const u=a+i*(b-a)/bays;
                    box(x+u,edge+side*.52,.62,1.12,base,h-base,i===0?'f3eade':brick,'efbf9e');
                }
            }
            continue;
        }

        if (dining) {
            // Double-height vertical openings under a bright terracotta parapet.
            if (span<9) continue;
            const n=Math.round(span/5.4), bay=span/n;
            const frame=side>0 ? '57595a' : 'bf684e';
            const start=axis && side>0 ? 0 : Math.round(n*.25);
            panel(start*bay-half,half,base,h-2.55,frame);
            for(let i=0;i<n;i++) {
                const u=(i+.5)*bay-half, r=bay*.18;
                panel(u-r,u+r,base+.4,h-3.2,'263f49',.19);
                panel(u-r,u+r,h-6.4,h-3.25,'68848f',.28);
                if(side>0 && i>=start) panel(u-r,u+r,h-8,h-7,'dee1d7',.28);
            }
            if (axis && side>0) {
                // The white 2 over the east corner also serves as a wayfinding cue.
                const u=half-3;
                for(const z of [h-2.25,h-1.31,h-.37]) panel(u,u+1.72,z,z+.29,'fffae8');
                panel(u+1.4,u+1.72,h-1.31,h-.37,'fffae8');
                panel(u,u+.32,h-2.25,h-1.31,'fffae8');
            }
            continue;
        }

        if (id===5) {
            // Alternating red spandrels and horizontal, dark-framed ribbon windows.
            for(let i=0;i<floors;i++) {
                const z=base+i*floor;
                panel(-half,half,z+.14,z+.48,'893e34');
                panel(-half,half,z+1,z+3.15,'354950');
                panel(-half,half,z+1.24,z+2.85,'79959c',.17);
                for(let j=5;j<span;j+=5) {
                    const u=j-half;
                    if(j%20===0) panel(u-2.5,u+2.5,z+.5,z+3.65,brick,.26);
                    else panel(u-.14,u+.14,z+.9,z+3.2,dark,.22);
                }
            }
        } else {
            // Punched windows on the public building and a glazed vertical bay.
            const n=Math.max(2,Math.round(span/4.5));
            const bay=(span-2)/n;
            for(let i=0;i<n;i++) {
                const u=(i+.5)*bay+1-half, r=bay*.26;
                for(let j=0;j<floors;j++) {
                    const z=base+j*floor;
                    panel(u-r,u+r,z+.72,z+3.56,dark);
                    panel(u-r,u+r,z+2.06,z+3.33,'7b959c',.17);
                }
            }
            panel(half-6,half-1,base,h-.7,'41565d',.24);
            for(let i=0;i<floors;i++) {
                const z=base+i*floor;
                panel(half-5.65,half-1.35,z+.25,z+3.4,'678691',.3);
            }
        }
    }
    // Pale coping over the brick perimeter, flat recessed roof and setbacks.
    box(x,y,width+.35,depth+.35,h,.45,brick,'f4d9bc');
    tile(x,y,width-1.9,depth-1.9,h+.5,high?'bcc2bc':dining?'95a09f':'aeb9b7');
    if (id===4) {
        for(const u of [left+7,right-7]) box(u,y,12,depth-1,h+.51,1.3,brick,'dad9cf');
    } else if (id===3) {
        for(const u of [left+4,right-4]) {
            box(u,y,7,depth-1,h+.51,2.6,'b65b52','efd0b3');
        }
        // Narrow stacked slabs read as balconies even in the untextured renderer.
        for(let i=1;i<floors;i++) {
            box(x,front+.52,width-2,1.18,base+i*floor-.32,.36,i%2 ? 'cc543f' : '858989','f6c6a4');
        }
    } else if (dining) {
        if (depth>10) {
            box(left+width*.23,y,width*.41,depth-3,h+.51,2.6,brick,'fed2ad');
            tile(left+width*.23,y,width*.41-2,depth-5,h+3.17,'929e9f');
            box(left+width*.44,y-3,1,14,h+.51,2.2,'495a60');
            for(let i=0;i<3;i++) box(x+2+i*3.2,y,2.5,6,h+.51,1,'7d9398','d8e4e0');
        }
    } else {
        if (id===5) {
            for(let i=1;i<floors;i++) {
                box(x,y,width+1,depth+1,base+i*floor-.24,.35,'934e42','dd8163');
            }
        }
        // Several short groups on the long roof, one per wing on the L block.
        const count=id===5 ? 3 : 1;
        const step=width*.72/count;
        for (let i=0;i<count;i++) {
            const u=x+step*(i-(count-1)/2);
            box(u,y,step*.9,depth*.4,h+.51,1.45,'9baaa7','e1e9df');
            for (let row=-1;row<=1;row++) tile(u,y+row*depth*.12,step*.82,depth*.086,h+2.01,'70888a');
        }
    }
    return true;
}
