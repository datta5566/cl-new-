(function(){
  "use strict";
  const button=document.getElementById("runTests");
  const results=document.getElementById("results");
  function report(name,ok,detail){
    const li=document.createElement("li");
    li.className=ok?"ok":"bad";
    li.textContent=(ok?"PASS — ":"FAIL — ")+name+(detail?" ("+detail+")":"");
    results.appendChild(li);
  }
  button.addEventListener("click",async()=>{
    button.disabled=true; results.replaceChildren();
    const id="smoke-"+Date.now();
    try{
      await window.DKStore.open();
      report("Database opens",true);
      const record={id,unit:"KN1",shift:"1st Shift",barcode:"TEST-0001",createdAt:new Date().toISOString()};
      await window.DKStore.put("records",record);
      const saved=await window.DKStore.get("records",id);
      report("Record write and read",!!saved&&saved.barcode===record.barcode);
      const queued=await window.DKStore.enqueueSync({entity:"record",entityId:id,operation:"upsert",payload:record});
      const pending=await window.DKStore.getPendingSyncJobs();
      report("Sync queue enqueue",pending.some(job=>job.id===queued.id));
      await window.DKStore.remove("records",id);
      report("Record delete",!(await window.DKStore.get("records",id)));
      await window.DKStore.remove("syncQueue",queued.id);
      report("Test cleanup",!(await window.DKStore.get("syncQueue",queued.id)));
      report("Storage smoke test completed",true,"No cloud sync was attempted");
    }catch(error){
      report("Storage test",false,error&&error.message?error.message:String(error));
    }finally{button.disabled=false;}
  });
})();
