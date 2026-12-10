' Task node inside the library. Verifies the args/control/output lifecycle
' across the component-library boundary, and that the task thread has its
' own GetGlobalAA() scope.

function init()
    m.top.functionName = "run"
end function

function run()
    args = m.top.args
    aa = GetGlobalAA()
    aa.taskLocal = "task-thread"
    m.top.output = {
        echoed: args,
        hasOwnScope: aa.taskLocal = "task-thread"
    }
end function
