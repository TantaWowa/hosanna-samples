' Drives the component-library spike checklist and prints one
' "SPIKE-RESULT: <check>=PASS|FAIL detail" line per item, finishing with
' "SPIKE-COMPLETE". Watch via telnet <device> 8085.

sub init()
    m.results = []
    m.pendingSections = 3 ' spikeLib + rafLib + HosannaVendorLib checks
    m.statusLabel = m.top.findNode("statusLabel")

    m.spikeLib = m.top.findNode("spikeLib")
    m.spikeLib.observeField("loadStatus", "onSpikeLibStatus")
    m.spikeLib.uri = "%LIB_URL%"

    m.rafLib = m.top.findNode("rafLib")
    m.rafLib.observeField("loadStatus", "onRafLibStatus")
    m.rafLib.uri = "%RAF_URL%"

    m.vendorLib = m.top.findNode("HosannaVendorLib")
    m.vendorLib.observeField("loadStatus", "onVendorLibStatus")
    m.vendorLib.uri = "%VENDOR_URL%"
end sub

sub onSpikeLibStatus()
    status = m.spikeLib.loadStatus
    print "SPIKE: spikeLib loadStatus = "; status
    if status = "ready"
        record("libLoad", true, "")
        runWidgetChecks()
    else if status = "failed"
        record("libLoad", false, "ComponentLibrary failed to load")
        sectionDone()
    end if
end sub

sub onRafLibStatus()
    status = m.rafLib.loadStatus
    print "SPIKE: rafLib loadStatus = "; status
    if status = "ready"
        record("rafLibLoad", true, "Library statement compiled inside complib")
        runRafCheck()
    else if status = "failed"
        record("rafLibLoad", false, "lib with Library Roku_Ads.brs failed to load/compile")
        sectionDone()
    end if
end sub

sub runWidgetChecks()
    widget = CreateObject("roSGNode", "spikeLib:SpikeWidget")
    record("createWidget", widget <> invalid, "namespaced CreateObject")
    if widget = invalid
        sectionDone()
        return
    end if

    record("initField", widget.message = "hello from lib", "got: " + widget.message)

    pong = widget.callFunc("ping", "abc")
    pongOk = false
    if pong <> invalid then pongOk = (pong = "pong:abc:v1")
    record("callFuncSharedFile", pongOk, "nested shared brs resolved via pkg:/ in lib")

    internalOk = widget.callFunc("createInternal")
    record("bareNameCreate", internalOk = true, "lib code creating sibling lib node by bare name")

    wrote = widget.callFunc("probeGlobal", "spikeProbe", "from-lib")
    record("libWroteGlobal", wrote = true, "")

    seen = invalid
    if m.global.hasField("spikeProbe") then seen = m.global.spikeProbe
    record("globalShared", seen = "from-lib", "consumer sees lib m.global write")

    m.task = CreateObject("roSGNode", "spikeLib:SpikeTask")
    record("createTask", m.task <> invalid, "")
    if m.task <> invalid
        m.task.observeField("output", "onTaskOutput")
        m.task.args = { value: 42 }
        m.task.control = "RUN"
    else
        sectionDone()
    end if
end sub

sub onTaskOutput()
    out = m.task.output
    ok = false
    scopeOk = false
    if out <> invalid and out.echoed <> invalid
        ok = (out.echoed.value = 42)
        scopeOk = (out.hasOwnScope = true)
    end if
    record("taskLifecycle", ok, "args/control/output across lib boundary")
    record("taskOwnScope", scopeOk, "task thread GetGlobalAA is its own scope")
    sectionDone()
end sub

sub onVendorLibStatus()
    status = m.vendorLib.loadStatus
    print "SPIKE: HosannaVendorLib loadStatus = "; status
    if status = "ready"
        record("hosannaLibLoad", true, "transpiled hosanna library loaded")
        runVendorChecks()
    else if status = "failed"
        record("hosannaLibLoad", false, "hosanna-vendor-lib.zip failed to load")
        sectionDone()
    end if
end sub

sub runVendorChecks()
    analytics = CreateObject("roSGNode", "HosannaVendorLib:VendorAnalytics")
    record("hosannaCreate", analytics <> invalid, "generated VendorAnalytics node")
    if analytics = invalid
        sectionDone()
        return
    end if
    analytics.writeKey = "device-key"
    analytics.enabled = true
    analytics.callFunc("track", "spike_event", { check: 1 })
    lastEvent = analytics.lastEvent
    ok = false
    if lastEvent <> invalid and lastEvent.name <> invalid then ok = (lastEvent.name = "spike_event")
    detail = "lastEvent after callFunc track"
    record("hosannaCallFunc", ok, detail)
    flushed = analytics.callFunc("flush")
    record("hosannaFlush", flushed = 1, "queued event count returned")

    m.vendorTask = CreateObject("roSGNode", "HosannaVendorLib:VendorAnalyticsTask")
    record("hosannaTaskCreate", m.vendorTask <> invalid, "generated VendorAnalyticsTask node")
    if m.vendorTask <> invalid
        m.vendorTask.observeField("output", "onVendorTaskOutput")
        m.vendorTask.args = { payload: { event: "device-spike" } }
        m.vendorTask.control = "RUN"
    else
        sectionDone()
    end if
end sub

sub onVendorTaskOutput()
    out = m.vendorTask.output
    ok = false
    detail = "HsPromise settlement on the task thread"
    if out <> invalid and out.delivered <> invalid
        ok = (out.delivered = true)
        if out.payload <> invalid and out.payload.event <> invalid then detail = detail + ", payload echoed: " + out.payload.event
    end if
    record("hosannaTaskSettled", ok, detail)

    runCodeLibraryChecks()
    sectionDone()
end sub

sub runCodeLibraryChecks()
    initOk = HosannaCodeLib_hs_lib_init()
    record("codeLibInit", initOk = true, "lib_init registered reflection in plain channel scope")

    ctor = hs_getClassByName("GreetingService")
    record("codeLibResolve", ctor <> invalid, "hs_getClassByName resolved prefixed module")
    if ctor = invalid then return

    svc = ctor()
    msg = svc.addGreeting("roku")
    record("codeLibClassUse", msg = "hello roku" and svc.count() = 1, "cross-module class works: " + msg)
end sub

sub runRafCheck()
    m.rafTask = CreateObject("roSGNode", "rafLib:SpikeRafProbe")
    if m.rafTask = invalid
        record("rafProbeCreate", false, "")
        sectionDone()
        return
    end if
    m.rafTask.observeField("output", "onRafOutput")
    m.rafTask.control = "RUN"
end sub

sub onRafOutput()
    out = m.rafTask.output
    available = false
    detail = ""
    if out <> invalid
        available = (out.rafAvailable = true)
        detail = out.message
    end if
    record("rafInLibScope", available, detail)
    sectionDone()
end sub

sub record(name as string, ok as boolean, detail as string)
    line = "SPIKE-RESULT: " + name + "="
    if ok
        line = line + "PASS"
    else
        line = line + "FAIL"
    end if
    if detail <> "" then line = line + " (" + detail + ")"
    print line
    m.results.push(line)
    m.statusLabel.text = joinResults()
end sub

sub sectionDone()
    m.pendingSections = m.pendingSections - 1
    if m.pendingSections <= 0
        print "SPIKE-COMPLETE"
        m.statusLabel.text = joinResults() + chr(10) + "SPIKE-COMPLETE"
    end if
end sub

function joinResults() as string
    text = ""
    for each line in m.results
        text = text + line + chr(10)
    end for
    return text
end function
