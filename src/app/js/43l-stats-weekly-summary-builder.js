// Pure builder for local-calendar weekly summaries shown in Statistics.
function buildStatsWeeklySummaryRows(monday,timeZone,summaries,chartDayForAnchor,dayKey,formatLabel,weekCount=8,firstDay=1){
  const anchor=new Date(monday);
  if(!Number.isFinite(anchor.getTime())||typeof chartDayForAnchor!=='function'||typeof dayKey!=='function'||typeof formatLabel!=='function')return[];
  anchor.setHours(12,0,0,0);
  const normalizedFirstDay=Number.isInteger(firstDay)&&firstDay>=0&&firstDay<=6?firstDay:1;
  anchor.setDate(anchor.getDate()-((anchor.getDay()-normalizedFirstDay+7)%7));
  const count=Number.isInteger(weekCount)&&weekCount>0?weekCount:8,weeks=[];
  for(let wi=count-1;wi>=0;wi--){
    const start=new Date(anchor);start.setDate(start.getDate()-wi*7);
    let total=0,daysWithFast=0;
    for(let di=0;di<7;di++){
      const date=new Date(start);date.setDate(start.getDate()+di);
      const day=chartDayForAnchor(date,timeZone,summaries);
      if(day){total+=day.totalFastMs;if(day.totalFastMs>0)daysWithFast++;}
    }
    weeks.push({key:dayKey(start,timeZone),start,totalFastMs:total,daysWithFast,label:formatLabel(start)});
  }
  return weeks;
}

function buildStatsWeeklySummaryRowsFromDayTotals(monday,timeZone,dayTotals,dayKey,formatLabel,weekCount=8,firstDay=1){
  const anchor=new Date(monday);
  if(!Number.isFinite(anchor.getTime())||!dayTotals||typeof dayTotals.entries!=='function'||typeof dayKey!=='function'||typeof formatLabel!=='function')return[];
  anchor.setHours(12,0,0,0);
  const normalizedFirstDay=Number.isInteger(firstDay)&&firstDay>=0&&firstDay<=6?firstDay:1;
  anchor.setDate(anchor.getDate()-((anchor.getDay()-normalizedFirstDay+7)%7));
  const weekly=new Map();
  for(const [rawKey,rawValue] of dayTotals.entries()){
    const match=String(rawKey||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if(!match)continue;
    const date=new Date(Date.UTC(+match[1],+match[2]-1,+match[3]));
    const shift=(date.getUTCDay()-normalizedFirstDay+7)%7;
    date.setUTCDate(date.getUTCDate()-shift);
    const key=`${date.getUTCFullYear()}-${String(date.getUTCMonth()+1).padStart(2,'0')}-${String(date.getUTCDate()).padStart(2,'0')}`;
    const totalFastMs=typeof rawValue==='number'?rawValue:Number(rawValue?.totalFastMs)||0;
    if(!(totalFastMs>0))continue;
    const row=weekly.get(key)||{totalFastMs:0,daysWithFast:0};
    row.totalFastMs+=totalFastMs;
    row.daysWithFast++;
    weekly.set(key,row);
  }
  const count=Number.isInteger(weekCount)&&weekCount>0?weekCount:8,weeks=[];
  for(let wi=count-1;wi>=0;wi--){
    const start=new Date(anchor);start.setDate(start.getDate()-wi*7);
    const dateKey=dayKey(start,timeZone),match=String(dateKey||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    let key=String(dateKey||'');
    if(match){
      const date=new Date(Date.UTC(+match[1],+match[2]-1,+match[3]));
      date.setUTCDate(date.getUTCDate()-((date.getUTCDay()-normalizedFirstDay+7)%7));
      key=`${date.getUTCFullYear()}-${String(date.getUTCMonth()+1).padStart(2,'0')}-${String(date.getUTCDate()).padStart(2,'0')}`;
    }
    const row=weekly.get(key);
    weeks.push({key,start,totalFastMs:row?.totalFastMs||0,daysWithFast:row?.daysWithFast||0,label:formatLabel(start)});
  }
  return weeks;
}
