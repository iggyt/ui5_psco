sap.ui.define([
	"sap/ui/core/format/DateFormat"
	], function (DateFormat) {
	"use strict";
	

	return {
		
		currencyValue : function (sValue) {
			if (!sValue) {
				return "";
			}

			return parseFloat(sValue).toFixed(2);
		},
		
		value : function (sValue) {
			if (!sValue) {
				return "";
			}

			return parseFloat(sValue).replace(",",".");
			
		},
		
        state: function (finalConfirmation) {
        	if (finalConfirmation === "x") {
        		return "Endrückmeldung";
        	} else {
        		return "Teilrückmeldung";
        	}	
        },
        
        highlight: function (highlight) {
        	if (highlight === "X") {
        		return "Error";
        	} else {
        		return "Information";
        	}
        },
 
        formatTime: function(date) {
        	if (date && date.ms){
		       return DateFormat.getTimeInstance({pattern: "HH:mm"}).format(new Date(date.ms));
            }
        }
	};

});