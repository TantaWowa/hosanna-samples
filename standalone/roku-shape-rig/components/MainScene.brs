sub init()
  m.top.backgroundColor = "0x26313AFF"
  m.top.FindNode("title").font.size = 42
  m.top.FindNode("timing").font.size = 27

  m.runTimer = CreateObject("roTimespan")
  m.runTimer.Mark()
  m.completedWorkers = 0
  for workerId = 0 to 4
    worker = CreateObject("roSGNode", "ShapeWorker")
    worker.id = "shapeWorker" + workerId.ToStr()
    worker.ObserveField("result", "onWorkerResult")
    m.top.AppendChild(worker)
    worker.request = { workerId: workerId, workerCount: 5 }
    worker.control = "RUN"
  end for
end sub

sub onWorkerResult(event as object)
  payload = event.GetData()
  if payload = invalid or payload.results = invalid then return
  for each result in payload.results
    print "[ShapeLab:FILES:P5] worker="; payload.workerId; " patches="; result.patchCount; " in "; result.patchMs; "ms masks="; result.maskCount; " in "; result.maskMs; "ms"
  end for
  m.completedWorkers++
  if m.completedWorkers = 5
    elapsed = m.runTimer.TotalMilliseconds()
    m.top.FindNode("timing").text = "40 .9.png + 13 masks generated in " + elapsed.ToStr() + " ms"
    print "[ShapeLab:FILES:P5] COMPLETE in "; elapsed; "ms"
  end if
end sub
