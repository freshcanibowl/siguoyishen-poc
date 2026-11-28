/** Build38: compile all user-visible Tailwind utilities before packaging. */
module.exports={
  content:["./index.html","./app.js","./manage.js","./knowledge.js"],
  theme:{extend:{}},
  plugins:[],
  safelist:["hidden","flex","block","inline-flex","bg-teal-700","text-white","bg-slate-100","text-slate-700","bg-teal-600","text-slate-400","text-teal-700","animate-pulse","scale-110"]
};
