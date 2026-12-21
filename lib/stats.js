function summarize(result,reviews={}){return {violations:result.issues.length,defects:result.defects.length,confirmed:result.defects.filter(d=>reviews[d.key]?.state==='确认缺陷').length}}
module.exports={summarize};
