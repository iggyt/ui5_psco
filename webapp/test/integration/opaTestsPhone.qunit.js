/* global QUnit */

QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function() {
	"use strict";

	sap.ui.require([
		"com/ixlog/ui5pscdsconfirmation/test/integration/PhoneJourneys"
	], function() {
		QUnit.start();
	});
});