' Answers the open question: can a component-library script declare
' Library "Roku_Ads.brs" (firmware-resolved) even though RAF cannot be
' DELIVERED via a ComponentLibrary?
'
' This probe lives in its own library zip so a compile-time failure here
' does not poison the main spike checklist.

Library "Roku_Ads.brs"

function init()
    m.top.functionName = "run"
end function

function run()
    result = {
        rafAvailable: false,
        message: ""
    }
    try
        ads = Roku_Ads()
        result.rafAvailable = ads <> invalid
        result.message = "Roku_Ads() returned " + type(ads)
    catch e
        result.message = "threw: " + e.message
    end try
    m.top.output = result
end function
