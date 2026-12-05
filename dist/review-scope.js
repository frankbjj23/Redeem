// Preserve the sample in storage, but never mingle it with an uploaded-file review.
export function reviewScope(state) {
  const uploaded=state.documents.some(d=>!d.sample);
  if(!uploaded&&!state.uploadReviewStarted)return state;
  return {...state,documents:state.documents.filter(d=>!d.sample),flags:state.flags.filter(f=>!f.sample),caseInfo:state.caseInfo.sample?{...state.caseInfo,name:'Your document review',number:'',jurisdiction:'',sample:false,owner:'Family organizer',relationship:'Family member',stage:'Document review'}:state.caseInfo};
}
