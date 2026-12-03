// Pure local-calendar week-anchor policy for Statistics weekly summaries.
// Noon avoids midnight ambiguity on daylight-saving transition dates.
function startOfStatsWeek(date, firstDay=1){
  const d=new Date(date);
  d.setHours(12,0,0,0);
  const normalized=Number.isInteger(firstDay)&&firstDay>=0&&firstDay<=6?firstDay:1;
  const shift=(d.getDay()-normalized+7)%7;
  d.setDate(d.getDate()-shift);
  return d;
}

// Compatibility helper for existing Monday-based callers/tests.
function startOfStatsWeekMonday(date){return startOfStatsWeek(date,1);}
