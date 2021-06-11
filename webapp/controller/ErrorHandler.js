sap.ui.define([
	"sap/ui/base/Object",
	"sap/m/MessageBox"
], function (UI5Object, MessageBox) {
	"use strict";
	return UI5Object.extend("com.ixlog.ui5pscdsconfirmation.controller.ErrorHandler", {

		constructor : function (oComponent) {
			this._oResourceBundle = oComponent.getModel("i18n").getResourceBundle();
			this._oComponent = oComponent;
			this._oModel = oComponent.getModel();
			this._bMessageOpen = false;
			this._sErrorText = this._oResourceBundle.getText("errorText");
			this._oModel.attachMetadataFailed(function (oEvent) {
				var oParams = oEvent.getParameters();
				this._showServiceError(oParams.response);
			}, this);
			this._oModel.attachRequestFailed(function (oEvent) {
				var oParams = oEvent.getParameters();
				// An entity that was not found in the service is also throwing a 404 error in oData.
				// We already cover this case with a notFound target so we skip it here.
				// A request that cannot be sent to the server is a technical error that we have to handle though
				if (oParams.response.statusCode !== "404" || (oParams.response.statusCode === 404 && oParams.response.responseText.indexOf("Cannot POST") === 0)) {
					try{
						var obj2 = JSON.parse(oParams.response.responseText);
						if (obj2
					        && obj2.error
					        && obj2.error.innererror
					        && obj2.error.innererror.errordetails
					        && obj2.error.innererror.errordetails[2]
					        && obj2.error.innererror.errordetails[2].message
					        ) {
				        	var fehler0 = obj2.error.innererror.errordetails["0"].message;
					        var fehler1 = obj2.error.innererror.errordetails["1"].message;
					        var fehler2 = obj2.error.innererror.errordetails["2"].message;
					        this._showServiceError(fehler0 + "\n" + fehler1 + "\n" + fehler2);
					    } else {
					    // this._showServiceError("Es ist ein Fehler aufgetreten");
					    this._showServiceError(obj2.error.innererror.errordetails["0"].message + "\n" +  obj2.error.innererror.errordetails["1"].message);
					    }
					} catch (error) {
					    // this._showServiceError("Es ist ein Fehler aufgetreten");
					}
				}
			}, this);
		},

		_showServiceError : function (sDetails) {
			MessageBox.error(sDetails, {
			    title: "Fehler",                                      // default
			    onClose: null,                                       // default
			    styleClass: "",                                      // default
			    initialFocus: null,                                  // default
			    textDirection: sap.ui.core.TextDirection.Inherit     // default
			});
		}
	});
});
