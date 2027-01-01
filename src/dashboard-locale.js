// Translate dashboard controls only. Never rewrite record cells, filter values,
// backend keys, chart categories, submitted text or export schemas.
const dvBn_=new Map(Object.entries({
 'Category':'শ্রেণি','Previous fields':'আগের ফিল্ড','Next fields':'পরের ফিল্ড','Fields per view':'একসঙ্গে ফিল্ড','Presentation view':'উপস্থাপনা','Dashboard settings':'ড্যাশবোর্ড সেটিংস','Default chart':'ডিফল্ট চার্ট','Row target':'রেকর্ডের লক্ষ্য','Save settings':'সেটিংস সংরক্ষণ','Reload settings':'সেটিংস আবার দেখুন','Restore previous settings':'আগের সেটিংস ফেরান','Trend chart':'প্রবণতার চার্ট',Line:'রেখা',Bars:'স্তম্ভ',Area:'ক্ষেত্রফল','Data source':'ডাটার উৎস','Tracker':'ট্র্যাকার','Reporting year':'রিপোর্টের বছর',From:'শুরু',To:'শেষ',Refresh:'হালনাগাদ','Refresh dashboard':'ড্যাশবোর্ড হালনাগাদ','Reporting month (restricted)':'রিপোর্টের মাস (সীমিত)','From (service date)':'সেবার শুরুর তারিখ','To (service date)':'সেবার শেষ তারিখ','Trend interval':'সময়ের ব্যবধান','Group table by':'শ্রেণিবিন্যাস','Split table by':'উপশ্রেণি','Daily':'দৈনিক','Weekly':'সাপ্তাহিক','Monthly':'মাসিক',Custom:'নিজস্ব সময়সীমা',None:'কোনোটিই নয়',
 'All registers':'সব রেজিস্টার','← Architecture':'← কাঠামো','Filter by':'ফিল্টার','Field title filters':'ফিল্ডভিত্তিক ফিল্টার','Service / Register':'সেবা / রেজিস্টার','Service facility':'সেবাকেন্দ্র',Sex:'লিঙ্গ','Age group':'বয়সের শ্রেণি',Community:'জনগোষ্ঠী','Clear all filters':'সব ফিল্টার মুছুন','Clear all field filters':'সব ফিল্ড ফিল্টার মুছুন','Clear this filter':'এই ফিল্টার মুছুন','Clear filter':'ফিল্টার মুছুন','Apply filter':'ফিল্টার প্রয়োগ','Apply':'প্রয়োগ করুন',Cancel:'বাতিল',Close:'বন্ধ করুন','Advanced filters':'উন্নত ফিল্টার',Expression:'শর্ত','Apply expression':'শর্ত প্রয়োগ','Reset expression':'শর্ত মুছুন',
 'Reporting tools':'রিপোর্টের টুল','Working target · saved rows':'অস্থায়ী লক্ষ্যমাত্রা · সংরক্ষিত সারি','Save filters':'ফিল্টার সংরক্ষণ','Restore filters':'ফিল্টার ফেরান','Compare previous period':'আগের সময়ের সঙ্গে তুলনা','Print / PDF':'প্রিন্ট / PDF','Indicator definitions and sources':'সূচকের সংজ্ঞা ও উৎস','Register records':'রেজিস্টারের রেকর্ড','Distinct recorded Patient IDs':'স্বতন্ত্র রোগী আইডি','Distinct valid recorded Patient IDs':'স্বতন্ত্র বৈধ রোগী আইডি','Service types':'সেবার ধরন','Facilities':'সেবাকেন্দ্র','Rows with quality flags':'যাচাই প্রয়োজন এমন সারি','Quality checks':'মান যাচাই','Saved quality-flag rows':'যাচাই চিহ্নিত সারি','Duplicate receipt rows':'পুনরাবৃত্ত রসিদের সারি','Unverified receipt rows':'যাচাই হয়নি এমন রসিদ','Undated rows excluded':'তারিখ ছাড়া বাদ পড়া সারি','Coverage matrix':'সেবা বিস্তারের ছক','Facility comparison':'সেবাকেন্দ্রের তুলনা','Services by camp':'ক্যাম্পভিত্তিক সেবা','Monthly service trend':'মাসভিত্তিক সেবা','Services by location':'এলাকাভিত্তিক সেবা','Records by category':'শ্রেণিভিত্তিক রেকর্ড',
 'Saved Clinical Records':'সংরক্ষিত ক্লিনিক্যাল রেকর্ড','Record search':'রেকর্ড খুঁজুন','Rows per page':'প্রতি পৃষ্ঠায় সারি','Load record table':'রেকর্ড টেবিল দেখুন','Search / Refresh':'খুঁজুন / হালনাগাদ','Visible field titles (display only)':'দৃশ্যমান ফিল্ডের শিরোনাম','Show all fields':'সব ফিল্ড দেখুন','Sort current page':'বর্তমান পৃষ্ঠা সাজান','Then by':'এরপর','Direction':'ক্রম','Sort all matches':'সব ফল সাজান','Hide sort field':'নির্বাচিত ফিল্ড লুকান','Move sort field first':'নির্বাচিত ফিল্ড আগে আনুন',Ascending:'ছোট থেকে বড়',Descending:'বড় থেকে ছোট','Source order':'মূল ক্রম',Previous:'আগের',Next:'পরের',View:'দেখুন',Edit:'সংশোধন','Edit history':'পরিবর্তনের ইতিহাস','Review excluded':'বাদ পড়া রেকর্ড দেখুন','Exclude selected':'নির্বাচিত রেকর্ড বাদ দিন','Preview correction':'সংশোধন যাচাই','Apply previewed changes':'সংশোধন সংরক্ষণ',Field:'ফিল্ড','New value':'নতুন মান',Reason:'কারণ',
 'Record Export Centre':'রেকর্ড ডাউনলোড','Export aggregate data':'সারসংক্ষেপ ডাউনলোড','Download aggregate CSV':'সারসংক্ষেপ CSV','Export aggregate Excel':'সারসংক্ষেপ Excel','Download records':'রেকর্ড ডাউনলোড','Download next part':'পরের অংশ ডাউনলোড','Cancel export':'ডাউনলোড বাতিল',Format:'ফরম্যাট',Dataset:'ডাটাসেট',Download:'ডাউনলোড',Fields:'ফিল্ডসমূহ',Scope:'পরিসর','All fields':'সব ফিল্ড','Visible fields only':'শুধু দৃশ্যমান ফিল্ড','Current page':'বর্তমান পৃষ্ঠা','Selected records on current page':'বর্তমান পৃষ্ঠার নির্বাচিত রেকর্ড','All filtered source records':'ফিল্টার করা সব রেকর্ড','All dates · report exclusions omitted':'সব তারিখ · রিপোর্ট থেকে বাদ দেওয়া রেকর্ড ছাড়া','Current filtered report':'ফিল্টার করা রিপোর্ট','Clear category filters in this period':'এই সময়ের সব শ্রেণি','Filtered chart data':'ফিল্টার করা চার্টের ডাটা','Period ranges · omit counts below 10':'সময়ভিত্তিক সীমা · ১০-এর কম বাদ','Review packages':'রিপোর্ট প্যাকেজ পর্যালোচনা',
 'Live · source registers':'লাইভ · মূল রেজিস্টার','Live · saved records':'লাইভ · সংরক্ষিত রেকর্ড','Demo · 15 synthetic records':'ডেমো · ১৫টি নমুনা রেকর্ড','I am authorized to download and securely handle these restricted records.':'এই সীমিত রেকর্ড ডাউনলোড ও নিরাপদে ব্যবহারের অনুমতি আমার আছে।'
}));
const dvLanguage_=new WeakSet();
function dvLocalize_(host,bar,session){
 const toggle=mdButton_('বাংলা',()=>{if(dvLanguage_.has(session))dvLanguage_.delete(session);else dvLanguage_.add(session);start();});
 bar.append(toggle);
 const originals=new WeakMap(),selector='button,summary,h3,h4,.md-stat span,.rd-stat span,.md-field>span,.field>span,.md-check>span,strong,option';
 function translate(el){
  if(el.closest('td:not(.md-record-action),.md-options,.rd-facet-options,dl')||el.childElementCount)return;
  if(el.tagName==='OPTION'&&!['line','bars','area','live','demo','day','week','month','custom','filtered','full','current','selected','period','charts','coarse','all','visible','asc','desc',''].includes(el.value))return;
  const key=el.textContent.split(' · ')[0],label=dvBn_.has(el.textContent)?el.textContent:key;
  if(!dvBn_.has(label))return;
  const text=dvBn_.get(label)+el.textContent.slice(label.length);
  originals.set(el,[el.textContent,text]);el.textContent=text;
 }
 const observer=new MutationObserver(changes=>{
  for(const change of changes)for(const child of change.addedNodes){
   if(child.nodeType===3){if(change.target.matches(selector))translate(change.target);}
   else if(child.nodeType===1){if(child.matches(selector))translate(child);child.querySelectorAll(selector).forEach(translate);}
  }
 });
 function start(){
  observer.disconnect();
  const bn=dvLanguage_.has(session);toggle.textContent=bn?'English':'বাংলা';host.lang=bn?'bn':'en';
  host.querySelectorAll(selector).forEach(el=>{
   const original=originals.get(el);
   if(original&&el.textContent===original[1])el.textContent=original[0];
   if(bn)translate(el);
  });
  if(bn)observer.observe(host,{childList:true,subtree:true});
 }
 start();return ()=>observer.disconnect();
}
