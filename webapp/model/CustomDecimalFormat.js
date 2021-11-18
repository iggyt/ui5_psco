sap.ui.define([
	"sap/ui/model/SimpleType",
	 "sap/ui/model/ValidateException"
], function (SimpleType, ValidateException) {
	"use strict";

	return SimpleType.extend("com.ixlog.ui5pscdsconfirmation.model.CustomDecimalFormat", {
	
		parseValue: function(sValue, sInternalType) {
			if (sValue) {
				return sValue.replace(',', '.');
			}
		},
		formatValue: function(sValue, sInternalType) {
			if (sValue) {
				return sValue.replace('.', ',');
			}
		},
		
		validateValue: function(sValue, sInternalType) {
			// if (isNaN(sValue) || sValue === "" || sValue === "0" || sValue === "00" || sValue === "0.0" || sValue === "0.00" || sValue === undefined ) {
			if (isNaN(sValue) || sValue === "" || parseFloat(sValue) === 0 || sValue === undefined ) {
        		throw new ValidateException("Bitte eine Zahl eingeben!");
            } else {
            	if (sValue.length <1 || sValue.length > 6 || sValue.length-sValue.indexOf(".") > 3) {
            		throw new ValidateException(sValue + ' bitte im richtigen Format eingeben: xx,xx');
            	} else {

            	}
            }
		}
	});
}, true);


// sap.ui.define([
// 	"sap/ui/model/SimpleType"
// ], function (SimpleType) {
// 	"use strict";

// 	return SimpleType.extend("com.ixlog.ui5pscdsconfirmation.model.CustomDecimalFormat", {
	
// 		parseValue: function(sValue, sInternalType) {
// 			if (sValue) {
// 				return sValue.replace(',', '.');
// 			}
// 		},
// 		formatValue: function(sValue, sInternalType) {
// 			if (sValue) {
// 				return sValue.replace('.', ',');
// 			}
// 		},
		
// 		validateValue: function(sValue, sInternalType) {
// 		}

// 	});
// }, true);