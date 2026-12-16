export const categories = { compulsory: '必修', elective: '选修' };

export function resourceFormat(resource) {
    if (!resource.isExternal) return resource.link.split('.').pop().toUpperCase();
    const host = new URL(resource.link).hostname;
    if (host === 'pan.baidu.com') return '百度网盘';
    if (host === 'media.githubusercontent.com') return 'GitHub ZIP';
    return '外部链接';
}

export function courseKeywords(course, category) {
    const kind = categories[category];
    const terms = [course.title, kind, kind + course.title, course.teachers, ...(course.aliases || [])];
    for (const resource of course.resources) {
        terms.push(resource.text, resourceFormat(resource));
        if (!resource.isExternal) terms.push(resource.link.split('/').pop());
    }
    return terms;
}
