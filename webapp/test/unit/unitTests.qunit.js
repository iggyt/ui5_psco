/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"com/ixlog/ui5pscdsconfirmation/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});