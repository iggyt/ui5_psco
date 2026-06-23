/*global history */
sap.ui.define([
	"./BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/routing/History",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/Device",
	"../model/formatter"
], function (BaseController, JSONModel, History, Filter, FilterOperator, Device, formatter) {
	"use strict";

	return BaseController.extend("com.ixlog.ui5pscdsconfirmation.controller.Master", {

		formatter: formatter,

		/* =========================================================== */
		/* lifecycle methods                                           */
		/* =========================================================== */
		onInit: function () {
			var oList = this.byId("list"),
				oViewModel = this._createViewModel();

			this._oList = oList;
			this._oListFilterState = {
				aFilter: [],
				aSearch: []
			};

			this.setModel(oViewModel, "masterView");

			this.getView().addEventDelegate({
				onBeforeFirstShow: function () {
					this.getOwnerComponent().oListSelector.setBoundMasterList(oList);
				}.bind(this)
			});

			this.getRouter().getRoute("master").attachPatternMatched(this._onMasterMatched, this);
			// this.getRouter().getRoute("emptyDetail").attachPatternMatched(this._onMasterMatched, this);
			// this.getRouter().getRoute("object").attachPatternMatched(this._onOtherMatched, this);
			// this.getRouter().getRoute("confirm").attachPatternMatched(this._onOtherMatched, this);
			this.getRouter().attachBypassed(this.onBypassed, this);
		},

		/* =========================================================== */
		/* event handlers                                              */
		/* =========================================================== */

		onUpdateFinished: function (oEvent) {
			this._updateListItemCount(oEvent.getParameter("total"));
			this.getModel("masterView").setProperty("/busy", false);
			this._listLoaded = true;
			var oList = this.byId("list");
			if (oList.getSelectedItems().length === 0 && oList.getItems().length > 0 && this._listLoaded) {
				var firstProj = oList.getItems()[0];
				oList.setSelectedItem(firstProj);
				this._showDetail(firstProj);
			} else if (oList.getItems().length === 0 && this._listLoaded) {
				this.getRouter().navTo("noData", {});
			} else if (oList.getSelectedItems().length === 1 && oList.getItems().length > 0) {
				var selected = oList.getSelectedItem();
				this._showDetail(selected);
			}

		},

		onSelectionChange: function (oEvent) {
			this._showDetail(oEvent.getParameter("listItem") || oEvent.getSource());
		},

		_showDetail: function (oItem) {
			var bReplace = !Device.system.phone;
			this.getModel("appView").setProperty("/layout", "TwoColumnsMidExpanded");
			this.getRouter().navTo("object", {
				objectId: encodeURIComponent(oItem.getBindingContext().getProperty("pernr")),
				objectId1: encodeURIComponent(oItem.getBindingContext().getProperty("aplzl")),
				objectId2: encodeURIComponent(oItem.getBindingContext().getProperty("aufpl")),
				objectId3: encodeURIComponent(oItem.getBindingContext().getProperty("pspid"))
			}, bReplace);
		},

		/**
		 * Event handler for the bypassed event, which is fired when no routing pattern matched.
		 * If there was an object selected in the master list, that selection is removed.
		 * @public
		 */
		onBypassed: function () {
			this._oList.removeSelections(true);
		},

		onNavBack: function () {
			var sPreviousHash = History.getInstance().getPreviousHash(),
				oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");

			if (sPreviousHash !== undefined || !oCrossAppNavigator.isInitialNavigation()) {
				// eslint-disable-next-line sap-no-history-manipulation
				history.go(-1);
			} else {
				oCrossAppNavigator.toExternal({
					target: { shellHash: "#Shell-home" }
				});
			}
		},

		onAll: function (oEvent) {
			var all = this.getView().getModel("i18n").getResourceBundle().getText("all");
			var akti = this.getView().getModel("i18n").getResourceBundle().getText("akti");
			var _this = this;
			if (oEvent.getSource().getPressed()) {
				_this._oList.getBinding("items").filter([]);
				this.byId("filterButton").setText(all);
				this.byId("aktuellerTitel").setText(akti);
			} else {
				_this._oList.getBinding("items").filter(new Filter("all", FilterOperator.EQ, "'X'"));
				this.byId("filterButton").setText(akti);
				this.byId("aktuellerTitel").setText(all);
			}
		},

		_createViewModel: function () {
			return new JSONModel({
				isFilterBarVisible: false,
				filterBarLabel: "",
				delay: 0,
				title: this.getResourceBundle().getText("masterTitleCount", [0]),
				noDataText: this.getResourceBundle().getText("masterListNoDataText"),
				sortBy: "projpost1",
				groupBy: "None",
				busy: true
			});
		},

		_onMasterMatched: function () {
			
		},

		/**
		 * Sets the item count on the master list header
		 * @param {integer} iTotalItems the total number of items in the list
		 * @private
		 */
		_updateListItemCount: function (iTotalItems) {
			var sTitle;
			// only update the counter if the length is final
			if (this._oList.getBinding("items").isLengthFinal()) {
				sTitle = this.getResourceBundle().getText("masterTitleCount", [iTotalItems]);
				this.getModel("masterView").setProperty("/title", sTitle);
			}
		}

	});

});