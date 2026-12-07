const courses = [
  ['accel-force', '探究加速度与力、质量的关系', '力学', '调节小车的受力和质量，读打点纸带并比较加速度。'],
  ['projectile', '探究平抛运动的特点', '力学', '观察轨道末端水平滚出的小球，用描点记录比较水平与竖直方向的运动。'],
  ['centripetal', '探究向心力的影响因素', '力学', '转动向心力演示器，分别改变半径、角速度和质量。'],
  ['energy', '验证机械能守恒定律', '力学', '选取重物下落纸带上的点，比较重力势能减少量与动能增加量。'],
  ['capacitor', '观察电容器的充放电', '电磁学', '切换充放电电路，从电流曲线的面积估算转移的电荷量。'],
  ['emf', '测量电源电动势和内阻', '电磁学', '调节滑动变阻器，记录多组端电压和电流，利用图线分析电池参数。'],
  ['current-field', '电流的磁场', '电磁学', '比较直导线、圆环与螺线管的磁场分布，观察磁场方向。'],
  ['self-induction', '自感与涡流', '电磁学', '观察线圈通断电时的电流变化，并比较涡流产生的电磁阻尼。'],
  ['brownian', '布朗运动与扩散', '热学', '追踪悬浮微粒，比较温度和粒径对运动轨迹的影响。'],
  ['photoelectric', '光电效应', '近代物理', '改变入射光频率、光强和金属材料，比较光电流与遏止电压。'],
];

export const seniorLessons = courses.map(([slug, title, topic, description]) => ({
  id: 'hs-' + slug, title, topic, description,
  level: 'senior', source: 'senior', path: 'modules/senior/' + slug + '-step.html'
}));
