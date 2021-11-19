function initModel() {
	var sUrl = "/sap/opu/odata/ixlog/UI5SRV_PSCO_SRV/";
	var oModel = new sap.ui.model.odata.ODataModel(sUrl, true);
	sap.ui.getCore().setModel(oModel);
}