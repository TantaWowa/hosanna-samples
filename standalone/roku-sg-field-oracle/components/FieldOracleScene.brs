sub init()
  m.top.backgroundColor = "0x101018FF"
  status = m.top.findNode("status")
  status.text = "Running pure SceneGraph field oracle..."

  print "SG_ORACLE_BEGIN|safe-v1"
  report = hs_sgfc_native_run("safe-v1")
  print "SG_ORACLE_RESULT|" + FormatJson(report)
  print "SG_ORACLE_DONE|safe-v1"

  status.text = "Pure SceneGraph field oracle complete"
end sub

' Raw Roku SceneGraph contract probes.
'
' These functions intentionally bypass Hosanna's TypeScript observer wrappers so
' the standalone rig can distinguish native Roku behavior from transpiled behavior.
' Keep every returned value JSON-safe and every probe non-fatal.

function hs_sgfc_native_run(suite as string) as object
  deviceInfo = CreateObject("roDeviceInfo")
  report = {
    available: true
    implementation: "roku-native-brightscript"
    suite: suite
    provenance: {
      platform: "roku"
      deviceModel: deviceInfo.GetModel()
      firmwareVersion: deviceInfo.GetVersion()
      osVersion: deviceInfo.GetOSVersion()
    }
    cases: []
  }

  report.cases.push(hs_sgfc_native_dynamic_default_and_type())
  report.cases.push(hs_sgfc_native_case_insensitive_field_lookup())
  report.cases.push(hs_sgfc_native_dynamic_notification(false))
  report.cases.push(hs_sgfc_native_dynamic_notification(true))
  report.cases.push(hs_sgfc_native_builtin_direct_assignment())
  report.cases.push(hs_sgfc_native_falsey_builtin_set_field())
  report.cases.push(hs_sgfc_native_set_fields())
  report.cases.push(hs_sgfc_native_update())
  report.cases.push(hs_sgfc_native_update_add_fields())
  report.cases.push(hs_sgfc_native_container_copy())
  report.cases.push(hs_sgfc_native_event_payload())
  report.cases.push(hs_sgfc_native_observer_forms())
  report.cases.push(hs_sgfc_native_unobserve())
  report.cases.push(hs_sgfc_native_observer_cascade())
  report.cases.push(hs_sgfc_native_message_port())

  m.hs_sgfc_native_state = invalid
  return report
end function

function hs_sgfc_native_dynamic_default_and_type() as object
  node = CreateObject("roSGNode", "Node")
  addResult = node.addField("count", "integer", false)
  fields = node.getFields()
  fieldTypes = node.getFieldTypes()

  raw = {
    addResult: hs_sgfc_native_value_or_missing(addResult)
    hasField: node.hasField("count")
    defaultValue: hs_sgfc_native_value_or_missing(node.getField("count"))
    fieldType: hs_sgfc_native_value_or_missing(node.getFieldType("count"))
    getFieldsKind: hs_sgfc_native_kind(fields)
    getFieldsValue: hs_sgfc_native_aa_value_or_missing(fields, "count")
    getFieldTypesKind: hs_sgfc_native_kind(fieldTypes)
    getFieldTypesValue: hs_sgfc_native_aa_value_or_missing(fieldTypes, "count")
  }

  return hs_sgfc_native_case("dynamic-default-and-type", "metadata", raw)
end function

function hs_sgfc_native_case_insensitive_field_lookup() as object
  node = CreateObject("roSGNode", "Node")
  node.addField("CamelCount", "integer", false)
  setUpperResult = node.setField("CAMELCOUNT", 5)
  fields = node.getFields()
  fieldTypes = node.getFieldTypes()

  raw = {
    setUpperResult: hs_sgfc_native_value_or_missing(setUpperResult)
    hasOriginal: node.hasField("CamelCount")
    hasLower: node.hasField("camelcount")
    hasUpper: node.hasField("CAMELCOUNT")
    readOriginal: hs_sgfc_native_value_or_missing(node.getField("CamelCount"))
    readLower: hs_sgfc_native_value_or_missing(node.getField("camelcount"))
    readUpper: hs_sgfc_native_value_or_missing(node.getField("CAMELCOUNT"))
    typeOriginal: hs_sgfc_native_value_or_missing(node.getFieldType("CamelCount"))
    typeLower: hs_sgfc_native_value_or_missing(node.getFieldType("camelcount"))
    typeUpper: hs_sgfc_native_value_or_missing(node.getFieldType("CAMELCOUNT"))
    fieldsReadOriginal: hs_sgfc_native_aa_value_or_missing(fields, "CamelCount")
    fieldsReadLower: hs_sgfc_native_aa_value_or_missing(fields, "camelcount")
    fieldTypesReadOriginal: hs_sgfc_native_aa_value_or_missing(fieldTypes, "CamelCount")
    fieldTypesReadLower: hs_sgfc_native_aa_value_or_missing(fieldTypes, "camelcount")
  }

  return hs_sgfc_native_case("case-insensitive-field-lookup", "metadata", raw)
end function

function hs_sgfc_native_dynamic_notification(alwaysNotify as boolean) as object
  node = CreateObject("roSGNode", "Node")
  node.addField("count", "integer", alwaysNotify)
  state = hs_sgfc_native_begin_capture(node)
  observeResult = node.observeFieldScoped("count", "hs_sgfc_native_capture")

  state.trace.push("before:1")
  firstResult = node.setField("count", 1)
  state.trace.push("after:1")
  state.trace.push("before:1-again")
  secondResult = node.setField("count", 1)
  state.trace.push("after:1-again")
  unobserveResult = node.unobserveFieldScoped("count")

  raw = {
    alwaysNotify: alwaysNotify
    observeResult: hs_sgfc_native_value_or_missing(observeResult)
    firstResult: hs_sgfc_native_value_or_missing(firstResult)
    secondResult: hs_sgfc_native_value_or_missing(secondResult)
    unobserveResult: hs_sgfc_native_value_or_missing(unobserveResult)
    callbackCount: state.callbackCount
    events: state.events
    trace: state.trace
    finalValue: hs_sgfc_native_value_or_missing(node.getField("count"))
  }
  m.hs_sgfc_native_state = invalid

  id = "dynamic-change-only"
  if alwaysNotify then id = "dynamic-always-notify"
  return hs_sgfc_native_case(id, "setField", raw)
end function

function hs_sgfc_native_builtin_direct_assignment() as object
  node = CreateObject("roSGNode", "Group")
  node.id = "sgfc-built-in"
  state = hs_sgfc_native_begin_capture(node)
  observeResult = node.observeFieldScoped("opacity", "hs_sgfc_native_capture")

  state.trace.push("before:0.5")
  node.opacity = 0.5
  state.trace.push("after:0.5")
  state.trace.push("before:0.5-again")
  node.opacity = 0.5
  state.trace.push("after:0.5-again")
  unobserveResult = node.unobserveFieldScoped("opacity")

  raw = {
    observeResult: hs_sgfc_native_value_or_missing(observeResult)
    unobserveResult: hs_sgfc_native_value_or_missing(unobserveResult)
    callbackCount: state.callbackCount
    events: state.events
    trace: state.trace
    finalValue: node.opacity
  }
  m.hs_sgfc_native_state = invalid
  return hs_sgfc_native_case("builtin-direct-assignment", "assignment", raw)
end function

function hs_sgfc_native_falsey_builtin_set_field() as object
  node = CreateObject("roSGNode", "Group")
  node.focusable = false
  setResult = node.setField("focusable", true)

  raw = {
    valueBeforeSetField: false
    setResult: hs_sgfc_native_value_or_missing(setResult)
    finalValue: node.focusable
  }
  return hs_sgfc_native_case("falsey-builtin-set-field", "setField", raw)
end function

function hs_sgfc_native_set_fields() as object
  node = hs_sgfc_native_create_batch_node()
  state = hs_sgfc_native_begin_capture(node)
  state.captureBatchSnapshots = true
  firstObserveResult = node.observeFieldScoped("first", "hs_sgfc_native_capture")
  secondObserveResult = node.observeFieldScoped("second", "hs_sgfc_native_capture")

  result = node.setFields({
    first: 1
    second: 2
  })
  firstUnobserveResult = node.unobserveFieldScoped("first")
  secondUnobserveResult = node.unobserveFieldScoped("second")

  raw = {
    orderContract: "unspecified"
    result: hs_sgfc_native_value_or_missing(result)
    firstObserveResult: hs_sgfc_native_value_or_missing(firstObserveResult)
    secondObserveResult: hs_sgfc_native_value_or_missing(secondObserveResult)
    firstUnobserveResult: hs_sgfc_native_value_or_missing(firstUnobserveResult)
    secondUnobserveResult: hs_sgfc_native_value_or_missing(secondUnobserveResult)
    callbackCount: state.callbackCount
    snapshots: state.snapshots
    first: hs_sgfc_native_value_or_missing(node.getField("first"))
    second: hs_sgfc_native_value_or_missing(node.getField("second"))
  }
  m.hs_sgfc_native_state = invalid
  return hs_sgfc_native_case("set-fields", "setFields", raw)
end function

function hs_sgfc_native_update() as object
  node = hs_sgfc_native_create_batch_node()
  state = hs_sgfc_native_begin_capture(node)
  state.captureBatchSnapshots = true
  firstObserveResult = node.observeFieldScoped("first", "hs_sgfc_native_capture")
  secondObserveResult = node.observeFieldScoped("second", "hs_sgfc_native_capture")

  result = node.update({
    first: 3
    second: 4
  })
  firstUnobserveResult = node.unobserveFieldScoped("first")
  secondUnobserveResult = node.unobserveFieldScoped("second")

  raw = {
    orderContract: "unspecified"
    result: hs_sgfc_native_value_or_missing(result)
    firstObserveResult: hs_sgfc_native_value_or_missing(firstObserveResult)
    secondObserveResult: hs_sgfc_native_value_or_missing(secondObserveResult)
    firstUnobserveResult: hs_sgfc_native_value_or_missing(firstUnobserveResult)
    secondUnobserveResult: hs_sgfc_native_value_or_missing(secondUnobserveResult)
    callbackCount: state.callbackCount
    snapshots: state.snapshots
    first: hs_sgfc_native_value_or_missing(node.getField("first"))
    second: hs_sgfc_native_value_or_missing(node.getField("second"))
  }
  m.hs_sgfc_native_state = invalid
  return hs_sgfc_native_case("update", "update", raw)
end function

function hs_sgfc_native_update_add_fields() as object
  node = CreateObject("roSGNode", "Node")
  node.addField("count", "integer", false)
  node.setField("count", 1)
  result = node.update({
    count: 2
    addedCount: 7
  }, true)

  raw = {
    result: hs_sgfc_native_value_or_missing(result)
    count: hs_sgfc_native_value_or_missing(node.getField("count"))
    hasAddedCount: node.hasField("addedCount")
    addedCount: hs_sgfc_native_value_or_missing(node.getField("addedCount"))
    addedCountType: hs_sgfc_native_value_or_missing(node.getFieldType("addedCount"))
  }
  return hs_sgfc_native_case("update-add-fields", "update", raw)
end function

function hs_sgfc_native_container_copy() as object
  node = CreateObject("roSGNode", "Node")
  node.addField("payload", "assocarray", false)
  source = {
    nested: { value: "before" }
    numbers: [1, 2]
  }
  node.setField("payload", source)
  source.nested.value = "caller-mutated"
  source.numbers[0] = 9

  firstRead = node.getField("payload")
  storedAfterCallerMutation = firstRead.nested.value
  storedNumberAfterCallerMutation = firstRead.numbers[0]
  firstRead.nested.value = "reader-mutated"
  firstRead.numbers[0] = 8
  secondRead = node.getField("payload")

  raw = {
    storedAfterCallerMutation: storedAfterCallerMutation
    storedNumberAfterCallerMutation: storedNumberAfterCallerMutation
    storedAfterReaderMutation: secondRead.nested.value
    storedNumberAfterReaderMutation: secondRead.numbers[0]
  }
  return hs_sgfc_native_case("container-copy", "copy", raw)
end function

function hs_sgfc_native_event_payload() as object
  node = CreateObject("roSGNode", "Node")
  node.id = "sgfc-event-node"
  node.addField("context", "string", false)
  node.addField("value", "integer", false)
  node.setField("context", "context-before")

  state = hs_sgfc_native_begin_capture(node)
  state.captureEventPayload = true
  observeResult = node.observeFieldScoped("value", "hs_sgfc_native_capture", ["context"])
  node.setField("value", 4)
  node.setField("context", "context-after")
  unobserveResult = node.unobserveFieldScoped("value")

  raw = {
    observeResult: hs_sgfc_native_value_or_missing(observeResult)
    unobserveResult: hs_sgfc_native_value_or_missing(unobserveResult)
    callbackCount: state.callbackCount
    field: state.payloadField
    data: state.payloadData
    nodeId: state.payloadNodeId
    sameNode: state.payloadSameNode
    infoKind: state.payloadInfoKind
    infoContext: state.payloadInfoContext
    reentrantRead: state.payloadReentrantRead
  }
  m.hs_sgfc_native_state = invalid
  return hs_sgfc_native_case("event-payload", "observer", raw)
end function

function hs_sgfc_native_observer_forms() as object
  unscopedNode = CreateObject("roSGNode", "Node")
  unscopedNode.addField("value", "integer", false)
  unscopedState = hs_sgfc_native_begin_capture(unscopedNode)
  observeResult = unscopedNode.observeField("value", "hs_sgfc_native_capture")
  unscopedNode.setField("value", 1)
  unobserveResult = unscopedNode.unobserveField("value")
  unscopedCount = unscopedState.callbackCount
  unscopedEvents = unscopedState.events

  scopedNode = CreateObject("roSGNode", "Node")
  scopedNode.addField("value", "integer", false)
  scopedState = hs_sgfc_native_begin_capture(scopedNode)
  scopedObserveResult = scopedNode.observeFieldScoped("value", "hs_sgfc_native_capture")
  scopedNode.setField("value", 1)
  scopedUnobserveResult = scopedNode.unobserveFieldScoped("value")

  raw = {
    observeFieldResult: hs_sgfc_native_value_or_missing(observeResult)
    observeFieldCallbackCount: unscopedCount
    observeFieldEvents: unscopedEvents
    unobserveFieldResult: hs_sgfc_native_value_or_missing(unobserveResult)
    observeFieldScopedResult: hs_sgfc_native_value_or_missing(scopedObserveResult)
    observeFieldScopedCallbackCount: scopedState.callbackCount
    observeFieldScopedEvents: scopedState.events
    unobserveFieldScopedResult: hs_sgfc_native_value_or_missing(scopedUnobserveResult)
  }
  m.hs_sgfc_native_state = invalid
  return hs_sgfc_native_case("observer-forms", "observer", raw)
end function

function hs_sgfc_native_unobserve() as object
  node = CreateObject("roSGNode", "Node")
  node.addField("value", "integer", false)
  state = hs_sgfc_native_begin_capture(node)
  observeResult = node.observeFieldScoped("value", "hs_sgfc_native_capture")
  node.setField("value", 1)
  countBeforeUnobserve = state.callbackCount
  unobserveResult = node.unobserveFieldScoped("value")
  node.setField("value", 2)

  raw = {
    observeResult: hs_sgfc_native_value_or_missing(observeResult)
    countBeforeUnobserve: countBeforeUnobserve
    unobserveResult: hs_sgfc_native_value_or_missing(unobserveResult)
    countAfterUnobserve: state.callbackCount
    events: state.events
    finalValue: hs_sgfc_native_value_or_missing(node.getField("value"))
  }
  m.hs_sgfc_native_state = invalid
  return hs_sgfc_native_case("unobserve", "observer", raw)
end function

function hs_sgfc_native_observer_cascade() as object
  node = CreateObject("roSGNode", "Node")
  node.addField("first", "integer", false)
  node.addField("second", "integer", false)
  node.addField("third", "integer", false)
  state = hs_sgfc_native_begin_capture(node)
  state.cascade = true
  firstObserveResult = node.observeFieldScoped("first", "hs_sgfc_native_capture")
  secondObserveResult = node.observeFieldScoped("second", "hs_sgfc_native_capture")
  thirdObserveResult = node.observeFieldScoped("third", "hs_sgfc_native_capture")

  node.setField("first", 10)

  firstUnobserveResult = node.unobserveFieldScoped("first")
  secondUnobserveResult = node.unobserveFieldScoped("second")
  thirdUnobserveResult = node.unobserveFieldScoped("third")
  raw = {
    firstObserveResult: hs_sgfc_native_value_or_missing(firstObserveResult)
    secondObserveResult: hs_sgfc_native_value_or_missing(secondObserveResult)
    thirdObserveResult: hs_sgfc_native_value_or_missing(thirdObserveResult)
    firstUnobserveResult: hs_sgfc_native_value_or_missing(firstUnobserveResult)
    secondUnobserveResult: hs_sgfc_native_value_or_missing(secondUnobserveResult)
    thirdUnobserveResult: hs_sgfc_native_value_or_missing(thirdUnobserveResult)
    callbackCount: state.callbackCount
    trace: state.trace
    first: hs_sgfc_native_value_or_missing(node.getField("first"))
    second: hs_sgfc_native_value_or_missing(node.getField("second"))
    third: hs_sgfc_native_value_or_missing(node.getField("third"))
  }
  m.hs_sgfc_native_state = invalid
  return hs_sgfc_native_case("observer-cascade", "observer", raw)
end function

function hs_sgfc_native_message_port() as object
  node = CreateObject("roSGNode", "Node")
  node.id = "sgfc-port-node"
  node.addField("value", "integer", false)
  port = CreateObject("roMessagePort")
  observeResult = node.observeField("value", port)
  node.setField("value", 3)
  message = port.getMessage()
  unobserveResult = node.unobserveField("value")

  raw = {
    observeResult: hs_sgfc_native_value_or_missing(observeResult)
    unobserveResult: hs_sgfc_native_value_or_missing(unobserveResult)
    hasMessage: message <> invalid
    field: "[missing]"
    data: "[missing]"
    nodeId: "[missing]"
  }
  if message <> invalid
    raw.field = message.getField()
    raw.data = message.getData()
    raw.nodeId = message.getNode()
  end if

  return hs_sgfc_native_case("message-port", "messagePort", raw)
end function

function hs_sgfc_native_create_batch_node() as object
  node = CreateObject("roSGNode", "Node")
  node.addField("first", "integer", false)
  node.addField("second", "integer", false)
  return node
end function

function hs_sgfc_native_begin_capture(node as object) as object
  state = {
    node: node
    callbackCount: 0
    events: []
    eventFields: []
    trace: []
    snapshots: {}
    captureBatchSnapshots: false
    captureEventPayload: false
    cascade: false
    payloadField: "[missing]"
    payloadData: "[missing]"
    payloadNodeId: "[missing]"
    payloadSameNode: false
    payloadInfoKind: "[missing]"
    payloadInfoContext: "[missing]"
    payloadReentrantRead: "[missing]"
  }
  m.hs_sgfc_native_state = state
  return state
end function

sub hs_sgfc_native_capture(event as object)
  state = m.hs_sgfc_native_state
  if state = invalid then return

  field = LCase(event.getField())
  data = hs_sgfc_native_value_or_missing(event.getData())
  state.callbackCount = state.callbackCount + 1
  state.events.push(data)
  state.eventFields.push(field)

  if state.cascade = true
    state.trace.push(field)
  else
    state.trace.push("callback")
  end if

  if state.captureBatchSnapshots = true
    state.snapshots[field] = {
      field: field
      data: data
      first: hs_sgfc_native_value_or_missing(state.node.getField("first"))
      second: hs_sgfc_native_value_or_missing(state.node.getField("second"))
    }
  end if

  if state.captureEventPayload = true
    state.payloadField = event.getField()
    state.payloadData = data
    state.payloadNodeId = hs_sgfc_native_value_or_missing(event.getNode())
    state.payloadSameNode = event.getRoSGNode().isSameNode(state.node)
    info = event.getInfo()
    state.payloadInfoKind = hs_sgfc_native_kind(info)
    state.payloadInfoContext = hs_sgfc_native_aa_value_or_missing(info, "context")
    state.payloadReentrantRead = hs_sgfc_native_value_or_missing(state.node.getField("value"))
  end if

  if state.cascade = true
    if field = "first"
      state.node.setField("second", event.getData() + 1)
    else if field = "second"
      state.node.setField("third", event.getData() + 1)
    end if
  end if
end sub

function hs_sgfc_native_case(id as string, api as string, raw as object) as object
  return {
    id: id
    api: api
    outcome: "completed"
    raw: raw
    comparable: hs_sgfc_native_comparable(id, raw)
  }
end function

function hs_sgfc_native_comparable(id as string, raw as object) as object
  if id = "dynamic-default-and-type"
    return {
      addSucceeded: raw.addResult = true
      hasField: raw.hasField
      defaultValue: raw.defaultValue
      fieldType: hs_sgfc_native_normalize_field_type(raw.fieldType)
      getFieldsValue: raw.getFieldsValue
      getFieldTypesValue: hs_sgfc_native_normalize_field_type(raw.getFieldTypesValue)
      getFieldsKind: hs_sgfc_native_semantic_map_kind(raw.getFieldsKind)
      getFieldTypesKind: hs_sgfc_native_semantic_map_kind(raw.getFieldTypesKind)
    }
  end if

  if id = "case-insensitive-field-lookup"
    return {
      hasOriginal: raw.hasOriginal
      hasLower: raw.hasLower
      hasUpper: raw.hasUpper
      readOriginal: raw.readOriginal
      readLower: raw.readLower
      readUpper: raw.readUpper
      typeOriginal: raw.typeOriginal
      typeLower: raw.typeLower
      typeUpper: raw.typeUpper
      fieldsReadOriginal: raw.fieldsReadOriginal
      fieldsReadLower: raw.fieldsReadLower
      fieldTypesReadOriginal: raw.fieldTypesReadOriginal
      fieldTypesReadLower: raw.fieldTypesReadLower
    }
  end if

  if id = "dynamic-change-only" or id = "dynamic-always-notify"
    return {
      alwaysNotify: raw.alwaysNotify
      callbackCount: raw.callbackCount
      events: raw.events
      trace: raw.trace
      finalValue: raw.finalValue
    }
  end if

  if id = "builtin-direct-assignment"
    return {
      callbackCount: raw.callbackCount
      events: raw.events
      trace: raw.trace
      finalValue: raw.finalValue
    }
  end if

  if id = "falsey-builtin-set-field"
    return {
      setAccepted: raw.setResult = true
      finalValue: raw.finalValue
    }
  end if

  if id = "set-fields" or id = "update"
    return hs_sgfc_native_batch_comparable(raw)
  end if

  if id = "update-add-fields"
    return {
      count: raw.count
      hasAddedCount: raw.hasAddedCount
      addedCount: raw.addedCount
      addedCountType: hs_sgfc_native_normalize_field_type(raw.addedCountType)
    }
  end if

  if id = "container-copy"
    return {
      storedAfterCallerMutation: raw.storedAfterCallerMutation
      storedNumberAfterCallerMutation: raw.storedNumberAfterCallerMutation
      storedAfterReaderMutation: raw.storedAfterReaderMutation
      storedNumberAfterReaderMutation: raw.storedNumberAfterReaderMutation
    }
  end if

  if id = "event-payload"
    return {
      callbackCount: raw.callbackCount
      field: raw.field
      data: raw.data
      nodeId: raw.nodeId
      sameNode: raw.sameNode
      infoKind: hs_sgfc_native_semantic_map_kind(raw.infoKind)
      infoContext: raw.infoContext
      reentrantRead: raw.reentrantRead
    }
  end if

  if id = "observer-forms"
    return {
      observeFieldCallbackCount: raw.observeFieldCallbackCount
      observeFieldEvents: raw.observeFieldEvents
      observeFieldScopedCallbackCount: raw.observeFieldScopedCallbackCount
      observeFieldScopedEvents: raw.observeFieldScopedEvents
    }
  end if

  if id = "unobserve"
    return {
      countBeforeUnobserve: raw.countBeforeUnobserve
      countAfterUnobserve: raw.countAfterUnobserve
      events: raw.events
      finalValue: raw.finalValue
    }
  end if

  if id = "observer-cascade"
    return {
      callbackCount: raw.callbackCount
      trace: raw.trace
      first: raw.first
      second: raw.second
      third: raw.third
    }
  end if

  if id = "message-port"
    return {
      hasMessage: raw.hasMessage
      field: raw.field
      data: raw.data
      nodeId: raw.nodeId
    }
  end if

  return {}
end function

function hs_sgfc_native_batch_comparable(raw as object) as object
  snapshots = raw.snapshots
  matchingEventDataCount = 0
  partialSnapshotCount = 0
  finalSnapshotCount = 0
  fields = ["first", "second"]

  for each field in fields
    if snapshots.doesExist(field)
      snapshot = snapshots[field]
      if snapshot.data = raw[field]
        matchingEventDataCount = matchingEventDataCount + 1
      end if
      if snapshot.first = raw.first and snapshot.second = raw.second
        finalSnapshotCount = finalSnapshotCount + 1
      else
        partialSnapshotCount = partialSnapshotCount + 1
      end if
    end if
  end for

  return {
    callbackCount: raw.callbackCount
    observedFirst: snapshots.doesExist("first")
    observedSecond: snapshots.doesExist("second")
    matchingEventDataCount: matchingEventDataCount
    partialSnapshotCount: partialSnapshotCount
    finalSnapshotCount: finalSnapshotCount
    first: raw.first
    second: raw.second
  }
end function

function hs_sgfc_native_normalize_field_type(value as dynamic) as dynamic
  valueType = type(value)
  if valueType = "String" or valueType = "roString"
    return LCase(value)
  end if
  return value
end function

function hs_sgfc_native_semantic_map_kind(value as dynamic) as dynamic
  if value = "associative-array" or value = "roAssociativeArray" or value = "object"
    return "map"
  end if
  return value
end function

function hs_sgfc_native_value_or_missing(value as dynamic) as dynamic
  valueType = type(value)
  if valueType = "<uninitialized>" or valueType = "Invalid" then
    return "[missing]"
  end if
  return value
end function

function hs_sgfc_native_aa_value_or_missing(value as dynamic, key as string) as dynamic
  if value = invalid then return "[missing]"
  if GetInterface(value, "ifAssociativeArray") = invalid then
    return "[not-associative-array]"
  end if
  if not value.doesExist(key) then return "[missing]"
  return hs_sgfc_native_value_or_missing(value[key])
end function

function hs_sgfc_native_kind(value as dynamic) as string
  if value = invalid then return "invalid"
  valueType = type(value)
  if valueType = "roArray" then return "array"
  if valueType = "roAssociativeArray" then return "associative-array"
  return valueType
end function
