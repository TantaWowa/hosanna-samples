' Generated-wrapper stand-in for the spike. Verifies:
' - pkg:/ script uris resolve to the LIBRARY root (this file + shared/spike_shared.brs)
' - init field writes are visible to the consumer
' - bare-name CreateObject of a sibling lib component works at runtime
' - m.global is shared with the host channel

function init()
    m.top.message = "hello from lib"
end function

function ping(value as string) as string
    return "pong:" + value + ":" + spike_shared_version()
end function

function createInternal() as boolean
    node = CreateObject("roSGNode", "SpikeInternal")
    if node = invalid
        return false
    end if
    return node.marker = "internal"
end function

function probeGlobal(key as string, value as string) as boolean
    fields = {}
    fields[key] = value
    m.global.addFields(fields)
    return m.global[key] = value
end function
