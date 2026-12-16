// Lingang. The sign (IMG_20260306_120916) supplies the plan, the views
// 115311, 120248 and 120317 supply the facade motifs. Counts are illustrative.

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
    const brick = high ? 'b8574b' : dining ? 'dd795a' : 'cd6851';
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
        if (high) {
            // Deep red end walls, narrow vertical lights and stacked balcony bays.
            const a=1-half,b=half-1;
            for (let i=0;i<floors;i++) {
                const z=base+i*floor;
                if (axis) {
                    panel(-1,.55,z+.25,z+3.7,'87a8b3');
                    panel(.55,half,z+.62,z+1.02,'f5dfc9');
                } else {
                    panel(a,b,z+.18,z+3.82,dark);
                    panel(a,b,z+1.67,z+3.3,i%3 ? '7998a5' : '87acb2',.17);
                    panel(a,b,z+.74,z+1.05,'d7cdc2',.26);
                    panel(a,b,z+3.5,z+4.13,'d68067',.24);
                }
            }
            if (!axis) {
                const bays=Math.round((span-2)/6);
                for (let i=0;i<=bays;i++) {
                    const u=a+i*(b-a)/bays;
                    box(x+u,edge+side*.52,1.08,1.12,base,h-base,brick,'efbf9e');
                }
            }
            continue;
        }

        if (dining) {
            // Double-height vertical openings under a bright terracotta parapet.
            if (span<9) continue;
            const n=Math.round(span/5.4), bay=span/n;
            const frame=side>0 ? '50585b' : 'bf684e';
            const start=Math.round(n*.25);
            panel(start*bay-half,half,base,h-2.55,frame);
            for(let i=0;i<n;i++) {
                const u=(i+.5)*bay-half, r=bay*.22;
                panel(u-r,u+r,base+.4,h-3.2,'263f49',.19);
                panel(u-r,u+r,h-6.4,h-3.25,'68848f',.28);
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
    if (high) {
        for(const u of [left+4,right-4]) {
            box(u,y,7,depth-1,h+.51,2.6,'b65b52','efd0b3');
        }
        // Narrow stacked slabs read as balconies even in the untextured renderer.
        for(let i=1;i<floors;i++) {
            box(x,front+.52,width-2,1.18,base+i*floor-.32,.36,'ac5949','f6c6a4');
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
