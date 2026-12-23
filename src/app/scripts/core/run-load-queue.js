/* ready: the last script. Runs the load-time work every script queued with __onReady, in queue order (= script order), after all scripts have loaded; an item that throws is reported (as an uncaught error) and the rest still run */
(function(){const q=loadTimeQueue;loadTimeQueue=null;for(const f of q){try{f()}catch(e){setTimeout(()=>{throw e})}}})();
