/*global location */
sap.ui.define([
	"./BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/MessageToast",
	"../model/formatter",
	"sap/m/library"
], function (BaseController, JSONModel, Filter, FilterOperator, MessageToast, formatter, mobileLibrary) {
	"use strict";

	return BaseController.extend("com.ixlog.ui5pscdsconfirmation.controller.Detail", {

		formatter: formatter,

		/* =========================================================== */
		/* lifecycle methods                                           */
		/* =========================================================== */

		onInit: function () {
			var oViewModel = new JSONModel({
				busy: false,
				delay: 0,
				highlight: "Information",
				aktiv: false,
				operations: [],
				project: {}
			});

			this.getRouter().getRoute("object").attachPatternMatched(this._onObjectMatched, this);
			this.getRouter().getRoute("noData").attachPatternMatched(this._onNoData, this);
			this.setModel(oViewModel, "detailView");
			this.getOwnerComponent().getModel().metadataLoaded().then(this._onMetadataLoaded.bind(this));
		},

		changeInfo: function () {
			if (!this._oUsr00) {
				var fragment = sap.ui.xmlfragment("com.ixlog.ui5pscdsconfirmation.view.fragments.InfoOP", this);
				this._oUsr00 = fragment;
				this.getView().addDependent(this._oUsr00);
			}
			this._oUsr00.open();
		},

		onClose: function () {
			this._oUsr00.close();
		},

		// onConfirmInfo: function (oEvent) {
		// 	var usr00 = oEvent.getSource().getBindingContext().getProperty("usr00");
		// 	var aplzl = oEvent.getSource().getBindingContext().getProperty("aplzl");
		// 	var aufpl = oEvent.getSource().getBindingContext().getProperty("aufpl");
		// 	var oModel = this.getView().getModel();
		// 	oModel.callFunction("/SetUsr00", {
		// 		method: "POST",
		// 		urlParameters: {
		// 			aplzl: aplzl,
		// 			aufpl: aufpl,
		// 			usr00: usr00
		// 		},
		// 		success: function (oData, oResponse) {
		// 		}.bind(this),
		// 		error: function (oError) {
		// 		}

		// 	});
		// 	this._oUsr00.close();
		// },

		_onNoData: function () {
			this.getModel("detailView").setProperty("/busy", false);
		},

		_onObjectMatched: function (oEvent) {
			var sObjectId = oEvent.getParameter("arguments").objectId;
			var sObjectId1 = oEvent.getParameter("arguments").objectId1;
			var sObjectId2 = oEvent.getParameter("arguments").objectId2;
			var sObjectId3 = oEvent.getParameter("arguments").objectId3;
			this.getModel("appView").setProperty("/layout", "TwoColumnsMidExpanded");
			this.getModel().metadataLoaded().then(function () {
				// var sObjectPath = this.getModel().createKey("ZPSUI5SRVOPS", {
				// 	pernr: sObjectId,
				// 	aplzl: sObjectId1,
				// 	aufpl: sObjectId2,

				// });
				// this._bindView("/" + sObjectPath);

				this.getModel().read("/ZPSUI5SRVOPS", {
					filters: [
                        new Filter("pernr", sap.ui.model.FilterOperator.EQ, sObjectId),
                        new Filter("aplzl", sap.ui.model.FilterOperator.EQ, sObjectId1),
                        new Filter("aufpl", sap.ui.model.FilterOperator.EQ, sObjectId2),
                        new Filter("pspid", sap.ui.model.FilterOperator.EQ, sObjectId3)
                    ],
                    success: function (oData) {
                        this.getModel("detailView").setProperty("/operations", oData.results);
						var oProject = {
							projpost1: oData.results[0].projpost1,
							pspid: oData.results[0].pspid,
							sttxt_proj: oData.results[0].sttxt_proj,
							asttx_proj: oData.results[0].asttx_proj,
							pstrt: oData.results[0].pstrt,
							pende: oData.results[0].pende,
							pernr: sObjectId,
							aplzl: sObjectId1,
                            aufpl: sObjectId2,
                            pspid: sObjectId3
						};
						this.getModel("detailView").setProperty("/project", oProject);
						this.getModel("detailView").setProperty("/busy", false);
                    }.bind(this),
				})
			}.bind(this));
		},

		// _bindView: function (sObjectPath) {
		// 	var oViewModel = this.getModel("detailView");
		// 	oViewModel.setProperty("/busy", false);
		// 	this.getView().bindElement({
		// 		path: sObjectPath,
		// 		events: {
		// 			change: this._onBindingChange.bind(this),
		// 			dataRequested: function () {
		// 				oViewModel.setProperty("/busy", true);
		// 			},
		// 			dataReceived: function () {
		// 				oViewModel.setProperty("/busy", false);
		// 			}
		// 		}
		// 	});

		// 	var oFilters = new Filter({
		// 		filters: [
		// 			new Filter("akti", sap.ui.model.FilterOperator.EQ, "X")], and: true
		// 	});
		// 	var allV = this.getView().getModel("i18n").getResourceBundle().getText("allV");
		// 	var aktiV = this.getView().getModel("i18n").getResourceBundle().getText("aktiV");

		// 	var that = this;

		// 	function withId(id, fn) {
		// 		var element = that.byId(id);
		// 		if (element) {
		// 			fn(element);
		// 		} else {
		// 			jQuery.sap.log.warning("No element with id " + id + " found in element tree");
		// 		}
		// 	}

		// 	withId("detailList", function (list) {
		// 		list.getBinding("items").filter(oFilters);
		// 	});
		// 	withId("ToggleProcessFilter", function (toggle) {
		// 		toggle.setText(allV);
		// 	});
		// 	withId("ProcessTableTitle", function (title) {
		// 		title.setText(aktiV);
		// 	});
		// 	this.getView().getElementBinding().refresh(true);

		// },

		// _onBindingChange: function () {
		// 	var oView = this.getView(),
		// 		oElementBinding = oView.getElementBinding();

		// 	var oList = this.byId("detailList");
		// 	var pspid = this.getView().getBindingContext().getProperty("pspid");
		// 	var pernr = this.getView().getBindingContext().getProperty("pernr");
		// 	var aFilters = new Filter({
		// 		filters: [
		// 			new Filter("akti", sap.ui.model.FilterOperator.EQ, "X"),
		// 			new Filter("pspid", sap.ui.model.FilterOperator.EQ, pspid),
		// 			new Filter("pernr", sap.ui.model.FilterOperator.EQ, pernr)], and: true
		// 	});
		// 	if (oList) {
		// 		var binding = oList.getBinding("items");
		// 		if (binding) {
		// 			binding.filter(aFilters);
		// 		}
		// 	}
		// 	// No data for the binding
		// 	if (!oElementBinding.getBoundContext()) {
		// 		this.getRouter().getTargets().display("detailObjectNotFound");
		// 		// if object could not be found, the selection in the master list
		// 		// does not make sense anymore.
		// 		this.getOwnerComponent().oListSelector.clearMasterListSelection();
		// 		return;
		// 	}
		// },

		_onMetadataLoaded: function () {
			var iOriginalViewBusyDelay = this.getView().getBusyIndicatorDelay(),
				oViewModel = this.getModel("detailView");
			oViewModel.setProperty("/delay", 0);
			oViewModel.setProperty("/busy", true);
			oViewModel.setProperty("/delay", iOriginalViewBusyDelay);
		},

		onFilterActivePressed: function (oEvent) {
			// var oList = this.byId("detailList");
			// var oBinding = oList.getBinding("items");
			var pspid = this.getModel("detailView").getProperty("/project/pspid"); // oEvent.getSource().getBindingContext().getProperty("pspid");
			// var prpspost1 = oEvent.getSource().getBindingContext().getProperty("prpspost1");
			var pernr = this.getModel("detailView").getProperty("/project/pernr"); // oEvent.getSource().getBindingContext().getProperty("pernr");
			var allV = this.getView().getModel("i18n").getResourceBundle().getText("allV");
			var aktiV = this.getView().getModel("i18n").getResourceBundle().getText("aktiV");
			var aFilter = [];
			if (oEvent.getSource().getPressed()) {
				aFilter.push(new Filter("akti", FilterOperator.EQ, "X"),
					new Filter("pspid", FilterOperator.EQ, pspid),
					new Filter("pernr", FilterOperator.EQ, pernr)
					// ,
					//new Filter("prpspost1", FilterOperator.EQ, prpspost1) 
				);
				// oBinding.filter(aFilter);
				this.byId("ToggleProcessFilter").setText(allV);
				this.byId("ProcessTableTitle").setText(aktiV);
			} else {
				// var aFilter = [];
				aFilter.push(new Filter("pspid", FilterOperator.EQ, pspid),
					new Filter("pernr", FilterOperator.EQ, pernr)
				);
				// oBinding.filter(aFilter2);
				// oBinding.filter();
				this.byId("ToggleProcessFilter").setText(aktiV);
				this.byId("ProcessTableTitle").setText(allV);
			}

			this.getModel().read("/ZPSUI5SRVOPS", {
				filters: aFilter,
				success: function (oData) {
					this.getModel("detailView").setProperty("/operations", oData.results);
				}.bind(this)
			});
		},

		/**
		 * Set the full screen mode to false and navigate to master page
		 */
		onCloseDetailPress: function () {
			this.getModel("appView").setProperty("/actionButtonsInfo/midColumn/fullScreen", false);
			// No item should be selected on master after detail page is closed
			this.getOwnerComponent().oListSelector.clearMasterListSelection();
			this.getRouter().navTo("master");
		},

		onRefresh: function () {
			var oList = this.byId("detailList");
			oList.getBinding("items").refresh();

		},

		onDetailsInfo: function () {
			if (!this._oInfo) {
				var fragment = sap.ui.xmlfragment("com.ixlog.ui5pscdsconfirmation.view.fragments.InfoProject", this);
				this._oInfo = fragment;
				this.getView().addDependent(this._oInfo);
			}
			this._oInfo.open();
		},

		onDetailsOkPressed: function () {
			this._oInfo.close();
		},

		onSelectionChange: function (oEvent) {
			this._toConfirm(oEvent.getParameter("listItem") || oEvent.getSource());
		},

		_toConfirm: function (oItem) {
			this.getModel("appView").setProperty("/layout", "ThreeColumnsEndExpanded");
			this.getRouter().navTo("confirm", {
				objectId: this.getModel("detailView").getProperty("/project/pernr"), //oItem.getBindingContext().getProperty("pernr"),
				objectId1: this.getModel("detailView").getProperty("/project/aplzl"), // oItem.getBindingContext().getProperty("aplzl"),
				objectId2: this.getModel("detailView").getProperty("/project/aufpl"), // oItem.getBindingContext().getProperty("aufpl"),
				objectId3: this.getModel("detailView").getProperty("/project/pspid") //oItem.getBindingContext().getProperty("pspid")
			});
		},

		toggleFullScreen: function () {
			var bFullScreen = this.getModel("appView").getProperty("/actionButtonsInfo/midColumn/fullScreen");
			this.getModel("appView").setProperty("/actionButtonsInfo/midColumn/fullScreen", !bFullScreen);
			if (!bFullScreen) {
				// store current layout and go full screen
				this.getModel("appView").setProperty("/previousLayout", this.getModel("appView").getProperty("/layout"));
				this.getModel("appView").setProperty("/layout", "MidColumnFullScreen");
			} else {
				// reset to previous layout
				this.getModel("appView").setProperty("/layout", this.getModel("appView").getProperty("/previousLayout"));
			}
		}
	});

});