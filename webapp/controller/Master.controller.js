/*global history */
sap.ui.define([
	"./BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/routing/History",
	"sap/ui/model/Filter",
	"sap/ui/model/Sorter",
	"sap/ui/model/FilterOperator",
	"sap/m/GroupHeaderListItem",
	"sap/ui/Device",
	"sap/ui/core/Fragment",
	"sap/m/MessageBox",
	"sap/m/MessageToast",
	"../model/formatter"
], function (BaseController, JSONModel, History, Filter, Sorter, FilterOperator, GroupHeaderListItem, Device, Fragment, MessageBox, MessageToast, formatter) {
	"use strict";

	return BaseController.extend("com.ixlog.ui5pscdsconfirmation.controller.Master", {

		formatter: formatter,

		/* =========================================================== */
		/* lifecycle methods                                           */
		/* =========================================================== */
		onInit : function () {
			var oList = this.byId("list"),
				oViewModel = this._createViewModel(),
				iOriginalBusyDelay = oList.getBusyIndicatorDelay();

			this._oList = oList;
			this._oListFilterState = {
				aFilter : [],
				aSearch : []
			};

			this.setModel(oViewModel, "masterView");

			oList.attachEventOnce("updateFinished", function(){
				// Restore original busy indicator delay for the list
				oViewModel.setProperty("/delay", iOriginalBusyDelay);
			});

			this.getView().addEventDelegate({
				onBeforeFirstShow: function () {
					this.getOwnerComponent().oListSelector.setBoundMasterList(oList);
				}.bind(this)
			});

			this.getRouter().getRoute("master").attachPatternMatched(this._onMasterMatched, this);
			this.getRouter().getRoute("object").attachPatternMatched(this._onOtherMatched, this);
			this.getRouter().getRoute("confirm").attachPatternMatched(this._onOtherMatched, this);
			this.getRouter().attachBypassed(this.onBypassed, this);
		},

		/* =========================================================== */
		/* event handlers                                              */
		/* =========================================================== */

		onUpdateFinished : function (oEvent) {
			this._updateListItemCount(oEvent.getParameter("total"));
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

		onRefresh : function () {
			this._oList.getBinding("items").refresh();
		},


		onSelectionChange : function (oEvent) {
			this._showDetail(oEvent.getParameter("listItem") || oEvent.getSource());	
		},
		
		_showDetail : function (oItem) {
			var bReplace = !Device.system.phone;
			this.getModel("appView").setProperty("/layout", "TwoColumnsMidExpanded");
			this.getRouter().navTo("object", {
				objectId : oItem.getBindingContext("masterView").getProperty("pernr"),
				objectId1 : oItem.getBindingContext("masterView").getProperty("aplzl"),
				objectId2 : oItem.getBindingContext("masterView").getProperty("aufpl")
			}, bReplace);
		},

		/**
		 * Event handler for the bypassed event, which is fired when no routing pattern matched.
		 * If there was an object selected in the master list, that selection is removed.
		 * @public
		 */
		onBypassed : function () {
			this._oList.removeSelections(true);
		},

		onNavBack : function() {
			var sPreviousHash = History.getInstance().getPreviousHash(),
				oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");

			if (sPreviousHash !== undefined || !oCrossAppNavigator.isInitialNavigation()) {
			// eslint-disable-next-line sap-no-history-manipulation
				history.go(-1);
			} else {
				oCrossAppNavigator.toExternal({
					target: {shellHash: "#Shell-home"}
				});
			}
		},

        onAll: function (oEvent) {
        	var all = this.getView().getModel("i18n").getResourceBundle().getText("all");
        	var akti = this.getView().getModel("i18n").getResourceBundle().getText("akti");
            var _this = this;
            if (oEvent.getSource().getPressed()) {
                this.getModel("masterView").setProperty("/acti", "X");
                this.byId("filterButton").setText(all);
                this.byId("aktuellerTitel").setText(akti);
                _this._loadMasterList();
            } else {
                this.getModel("masterView").setProperty("/acti", "X");
                this.byId("filterButton").setText(akti);
                this.byId("aktuellerTitel").setText(all);
                _this._loadMasterList2();
            }
        },

		_createViewModel : function() {
			return new JSONModel({
				isFilterBarVisible: false,
				filterBarLabel: "",
				delay: 0,
				title: this.getResourceBundle().getText("masterTitleCount", [0]),
				noDataText: this.getResourceBundle().getText("masterListNoDataText"),
				sortBy: "projpost1",
				groupBy: "None"
			});
		},

		_onMasterMatched :  function() {
			//Set the layout property of the FCL control to 'OneColumn'
			// this.getModel("appView").setProperty("/layout", "OneColumn");
			this._loadMasterList();
		},

		_onOtherMatched :  function() {
			if (!this._listLoaded) {
				this._loadMasterList();
			}
		},

		_loadMasterList2 : function() {
			this.getModel().read("/ZPSUI5SRVOPS", {
			                      success: function(result){
			                      	// console.log(result);
			                      	var projekte = this._createProjectList2(result.results);
			                      	this.getModel("masterView").setProperty("/projekte", projekte);
			                      	// console.log(this.getModel("masterView").getData())
			                      	this._listLoaded = true;
			                      }.bind(this)
			                      });

		},
		
		_loadMasterList : function() {
			this.getModel().read("/ZPSUI5SRVOPS", {
			                      success: function(result){
			                      	// console.log(result);
			                      	var projekte = this._createProjectList(result.results);
			                      	this.getModel("masterView").setProperty("/projekte", projekte);
									  this._listLoaded = true;

									  // console.log(this.getModel("masterView").getData())
			                      }.bind(this)
			                      });

		},
		_createProjectList:  function (vorgaenge){
			var aProj = [];
			var projectMap ={};
			vorgaenge.forEach(function(vorgang){
				if (vorgang.akti === "X" && !projectMap[vorgang.pspid]) {
				// if (!projectMap[vorgang.pspid]) {	
	      	      aProj.push(this._createProject(vorgang));
    			  projectMap[vorgang.pspid] = true;
    		}
			}.bind(this));
			return aProj;
		},
		
		_createProjectList2:  function (vorgaenge){
			var aProj = [];
			var projectMap ={};
			vorgaenge.forEach(function(vorgang){
				if (!projectMap[vorgang.pspid]) {	
	      	      aProj.push(this._createProject(vorgang));
    			  projectMap[vorgang.pspid] = true;
    		}
			}.bind(this));
			return aProj;

		},
		

		_createProject: function(vorgang) {
		    return {
            pspid: vorgang.pspid, //Projektdefinition
            aufpl: vorgang.aufpl, //Plannummer Vorgänge
            aplzl: vorgang.aplzl, //Zähler
            pernr: vorgang.pernr,
            projpost1: vorgang.projpost1, //PS: Kurzbeschreibung (erste Textzeile)
            pstrt: vorgang.pstrt, //Eckstarttermin PSP-Element
            pende: vorgang.pende, //Eckendtermin PSP-Element
            vornr: vorgang.vornr, //Vorgangsnummer
            prpspost1: vorgang.prpspost1, //PS: Kurzbeschreibung (erste Textzeile)
            akti: vorgang.akti,
            usr00: vorgang.usr00
		    };
		},

		// _showDetail : function (oItem) {
			
		// 	var bReplace = !Device.system.phone;
		// 	// set the layout property of FCL control to show two columns
		// 	this.getModel("appView").setProperty("/layout", "TwoColumnsMidExpanded");
		// 	this.getRouter().navTo("object", {
		// 		objectId : oItem.getBindingContext("masterView").getProperty("pernr"),
		// 		objectId1 : oItem.getBindingContext("masterView").getProperty("aplzl"),
		// 		objectId2 : oItem.getBindingContext("masterView").getProperty("aufpl")
		// 	}, bReplace);
		// },

		/**
		 * Sets the item count on the master list header
		 * @param {integer} iTotalItems the total number of items in the list
		 * @private
		 */
		_updateListItemCount : function (iTotalItems) {
			var sTitle;
			// only update the counter if the length is final
			if (this._oList.getBinding("items").isLengthFinal()) {
				sTitle = this.getResourceBundle().getText("masterTitleCount", [iTotalItems]);
				this.getModel("masterView").setProperty("/title", sTitle);
			}
		},

		/**
		 * Internal helper method to apply both filter and search state together on the list binding
		 * @private
		 */
		_applyFilterSearch : function () {
			var aFilters = this._oListFilterState.aSearch.concat(this._oListFilterState.aFilter),
				oViewModel = this.getModel("masterView");
			this._oList.getBinding("items").filter(aFilters, "Application");
			// changes the noDataText of the list in case there are no filter results
			if (aFilters.length !== 0) {
				oViewModel.setProperty("/noDataText", this.getResourceBundle().getText("masterListNoDataWithFilterOrSearchText"));
			} else if (this._oListFilterState.aSearch.length > 0) {
				// only reset the no data text to default when no new search was triggered
				oViewModel.setProperty("/noDataText", this.getResourceBundle().getText("masterListNoDataText"));
			}
		},

		_updateFilterBar : function (sFilterBarText) {
			var oViewModel = this.getModel("masterView");
			oViewModel.setProperty("/isFilterBarVisible", (this._oListFilterState.aFilter.length > 0));
			oViewModel.setProperty("/filterBarLabel", this.getResourceBundle().getText("masterFilterBarText", [sFilterBarText]));
		}

	});

});