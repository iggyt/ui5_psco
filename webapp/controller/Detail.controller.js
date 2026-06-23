/*global location */
sap.ui.define([
	"./BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"../model/formatter"
], function (BaseController, JSONModel, Filter, FilterOperator, formatter) {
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
				active: "X",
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

		_onNoData: function () {
			this.getModel("detailView").setProperty("/busy", false);
		},

		_onObjectMatched: function (oEvent) {
			var sObjectId = decodeURIComponent(oEvent.getParameter("arguments").objectId);
			var sObjectId1 = decodeURIComponent(oEvent.getParameter("arguments").objectId1);
			var sObjectId2 = decodeURIComponent(oEvent.getParameter("arguments").objectId2);
			var sObjectId3 = decodeURIComponent(oEvent.getParameter("arguments").objectId3);
			var active = this.getModel("detailView").getProperty("/active");
			this.getModel("appView").setProperty("/layout", "TwoColumnsMidExpanded");
			this.getModel().metadataLoaded().then(function () {
				this.getModel().read("/ZPSUI5SRVOPS", {
					filters: [
                        new Filter("pernr", sap.ui.model.FilterOperator.EQ, sObjectId),
                        new Filter("aplzl", sap.ui.model.FilterOperator.EQ, sObjectId1),
                        new Filter("aufpl", sap.ui.model.FilterOperator.EQ, sObjectId2),
                        new Filter("pspid", sap.ui.model.FilterOperator.EQ, sObjectId3),
						new Filter("akti", sap.ui.model.FilterOperator.EQ, active)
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

		_onMetadataLoaded: function () {
			var iOriginalViewBusyDelay = this.getView().getBusyIndicatorDelay(),
				oViewModel = this.getModel("detailView");
			oViewModel.setProperty("/delay", 0);
			oViewModel.setProperty("/busy", true);
			oViewModel.setProperty("/delay", iOriginalViewBusyDelay);
		},

		onFilterActivePressed: function (oEvent) {
			var pspid = this.getModel("detailView").getProperty("/project/pspid"); 
			var pernr = this.getModel("detailView").getProperty("/project/pernr");
			var allV = this.getView().getModel("i18n").getResourceBundle().getText("allV");
			var aktiV = this.getView().getModel("i18n").getResourceBundle().getText("aktiV");
			var aFilter = [];
			if (oEvent.getSource().getPressed()) {
				aFilter.push(
					new Filter("akti", FilterOperator.EQ, "X"),
					new Filter("pspid", FilterOperator.EQ, pspid),
					new Filter("pernr", FilterOperator.EQ, pernr)
				);
				this.getModel("detailView").setProperty("/active", "X");
				this.byId("ToggleProcessFilter").setText(allV);
				this.byId("ProcessTableTitle").setText(aktiV);
			} else {
				aFilter.push(
					new Filter("pspid", FilterOperator.EQ, pspid),
					new Filter("pernr", FilterOperator.EQ, pernr)
				);
				this.getModel("detailView").setProperty("/active", "");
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
			var aFilter = [];
			var pspid = this.getModel("detailView").getProperty("/project/pspid");
			var pernr = this.getModel("detailView").getProperty("/project/pernr");
			var active = this.getModel("detailView").getProperty("/active");
			aFilter.push(
				new Filter("akti", FilterOperator.EQ, active),
				new Filter("pspid", FilterOperator.EQ, pspid),
				new Filter("pernr", FilterOperator.EQ, pernr)
			);
			this.getModel().read("/ZPSUI5SRVOPS", {
				filters: aFilter,
				success: function (oData) {
					this.getModel("detailView").setProperty("/operations", oData.results);
				}.bind(this)
			});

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
				objectId: encodeURIComponent(this.getModel("detailView").getProperty(oItem.getBindingContextPath() + "/pernr")), 
				objectId1: encodeURIComponent(this.getModel("detailView").getProperty(oItem.getBindingContextPath() + "/aplzl")), 
				objectId2: encodeURIComponent(this.getModel("detailView").getProperty(oItem.getBindingContextPath() + "/aufpl")), 
				objectId3: encodeURIComponent(this.getModel("detailView").getProperty(oItem.getBindingContextPath() + "/pspid"))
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