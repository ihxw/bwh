// Planning example for 30 days. All amounts use decimal MB / GB.
export const trafficCases=[
  {name:'欧美询盘站',values:[800,0.8,2,6]},
  {name:'商品图较多的商城',values:[20000,3,20,80]}
];
export const estimateTraffic=([views,mb,orders,backups])=>{
  const pages=views*mb*30/1000;
  const total=pages+orders+backups;
  // Round only the comparison value to avoid crossing an exact tier due to IEEE 754 noise.
  const budget=Number((total*1.2).toFixed(8));
  return {pages,total,budget};
};
const formatter=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
export const quantity=n=>n>0&&n<0.01?'不足 0.01':formatter.format(n);
