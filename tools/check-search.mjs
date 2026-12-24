// Lightweight regression checks for typed questions and ambiguous buildings.
import assert from 'node:assert/strict';
import {normalize, keywords, ranked} from '../assets/js/search.js';
import {sites} from '../assets/js/campus-data.js';

const cases=[
    ['三 号楼','3号楼'],['临港３栋','临港三号楼'],['十二号楼','12#'],
    ['请问临港园区快递在哪？','临港快递'], ['临港宿舍多少钱','临港房费'],
    ['图书馆几点关门','图书馆时间'], ['食堂几点开门','食堂时间'],
    ['在读证明怎么开','在读证明'], ['枫林到临港怎么走','枫林到临港']
];
for (const [raw,expected] of cases) assert.equal(keywords(raw).join(''),normalize(expected),raw);
assert.notEqual(normalize('7号线'),normalize('7号楼'));

const items=[];
for (const [site,{name,places}] of Object.entries(sites)) {
    for(const [id,place] of Object.entries(places)) {
        if(place.title) continue;
        const title=id+' 号楼 · '+place.name;
        items.push({site,title,terms:normalize(name.slice(0,2)+title)});
    }
}
const lookup=q=>ranked(items,keywords(q));
assert.deepEqual(lookup('三号楼').map(x=>x.site).sort(),['fenglin','lingang']);
assert.equal(lookup('临港三号楼').length,1);
assert.equal(lookup('临港三号楼')[0].site,'lingang');
assert.equal(lookup('枫林 5号楼')[0].site,'fenglin');
assert.equal(lookup('临港3号楼')[0].title.startsWith('3 号楼'),true);
assert(!normalize('13号楼').includes(normalize('3号楼')));
console.log('首页问句、同号楼和园区筛选检查通过。');
