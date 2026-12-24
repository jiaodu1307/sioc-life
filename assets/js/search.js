// Canonicalise building numbers only in building names. Don't turn 7 号线 into a building.
export function normalize(value) {
    return value.normalize('NFKC').toLowerCase().replace(/[()·\s-]/g, '')
        .replace(/([一二三四五六七八九十]{1,3})(?=号楼|栋|#)/g, number => {
            const digits = '零一二三四五六七八九';
            if (!number.includes('十')) return digits.indexOf(number);
            const [tens, units] = number.split('十');
            return (tens ? digits.indexOf(tens) : 1) * 10 + (units ? digits.indexOf(units) : 0);
        })
        .replace(/(\d+)(?:号楼|栋|#楼?)/g, '#$1号楼');
}

// Preserve course codes. Strip common question endings before matching.
export function keywords(value) {
    const text = value.normalize('NFKC').trim()
        .replace(/([0-9一二三四五六七八九十])\s+(?=号楼|栋|#)/g, '$1')
        .replace(/^(请问一下|请问|我想找|我想查)\s*/, '')
        .replace(/[?!。]+$/, '')
        .replace(/(?:怎么走|在哪里|在哪儿?|怎么去|怎么坐|怎么找|在哪[儿里]?取|去哪取)(?:呢|啊)?$/, '')
        .replace(/(宿舍|住宿)(?:多少钱|怎么收费|价格|费用|费)$/, '房费')
        .replace(/(食堂|图书馆)(?:几点(?:钟|开|关|开门|关门|吃饭|开饭|开馆|闭馆)?|营业时间|开放时间|什么时候开门)$/, '$1时间')
        .replace(/(证明|成绩单|表格)(?:怎么开|怎么办|在哪里下载|下载)$/, '$1')
        .replace(/(枫林|临港)园区(?=\S)/g, '$1');
    return text.split(/\s+/).map(normalize).filter(Boolean);
}

export function ranked(items, terms) {
    const query=terms.join('');
    const campus=/^(枫林|临港)(?:园区)?$/.exec(query);
    if (campus) {
        const key=campus[1]==='临港'?'lingang':'fenglin';
        const paths=['life/'+key+'.html','life/campus.html?campus='+key,'life/transportation.html#'+key,
            'life/food.html?campus='+key,key==='lingang'?'life/lingang.html#dorm':'life/accommodation.html#inside-grid'];
        return paths.map(url=>items.find(item=>item.url===url)).filter(Boolean);
    }
    let results=items.filter(item=>terms.every(term=>item.terms.includes(term)));
    if (!results.length && /^(枫林|临港).+/.test(query)) {
        results=items.filter(item=>item.terms.includes(query.slice(0,2)) && item.terms.includes(query.slice(2)));
    }
    const byNumber=query.includes('号楼');
    if (/^#\d+号楼$/.test(query) && results.some(item=>item.site)) {
        results=results.filter(item=>item.site);
    }
    function score(item) {
        const title=normalize(item.title);
        if (item.site && byNumber) return 6;
        if (title===query) return 5;
        if (item.site) return 0;
        if (title.startsWith(query)) return 4;
        if (title.includes(query)) return 3;
        if (item.section==='指南') return 2;
        if (title.includes(terms[0])) return 1;
        return .5;
    }
    return results.sort((a,b)=>score(b)-score(a));
}
