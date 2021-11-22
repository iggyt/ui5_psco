sap.ui.define([
	"./BaseController",
	"sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter", 
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
	"../model/formatter",
	"../model/CustomDecimalFormat",
	"sap/ui/core/Fragment",
	"sap/m/library"
], function (BaseController, JSONModel, Filter, FilterOperator, MessageToast, MessageBox, formatter, CustomDecimalFormat, Fragment, mobileLibrary) {
	"use strict";

	return BaseController.extend("com.ixlog.ui5pscdsconfirmation.controller.Confirm", {

		formatter: formatter,
		
		types: {
			catsh: new CustomDecimalFormat({}, {
				// Constraints
				precision: 4,
				scale: 2,
				nullable: false
			})
		},

		onInit : function () {
			var oViewModel = new JSONModel({
				busy : true,
				delay : 0,
				endrueck : true,
				finalConfirmation : true,
				aTimeline: [],
				hasValidationErrors : false,
				valid : true,
				saveEnabled : false,
				saveComment : false
			});
			
			this.getRouter().getRoute("confirm").attachPatternMatched(this._onObjectMatched, this);
			
			this.setModel(oViewModel, "confirmView");
			this.getOwnerComponent().getModel().metadataLoaded().then(this._onMetadataLoaded.bind(this));
			var messageManager = sap.ui.getCore().getMessageManager();
            messageManager.registerObject(this.getView(), true);
           

		},
		

		toCats: function (oEvent) {
			if (!this._oCatsDialog) {
				var fragment = sap.ui.xmlfragment("com.ixlog.ui5pscdsconfirmation.view.fragments.Zeiterfassung",this);
				this._oCatsDialog = fragment;
				this.getView().addDependent(this._oCatsDialog);
			}
			var viewData = this.getView().getBindingContext().getObject();
			var aufpl = viewData.aufpl;
			var aplzl = viewData.aplzl;
			this._filterActivityCombo({
				aufpl: aufpl,
				aplzl: aplzl
			});
			this._oCatsDialog.open();
			return this._oCatsDialog;
		},
		
		_filterActivityCombo: function(filterData) {
			var viewModel = this.getView().getModel("confirmView");
			var activityTypeCombo = sap.ui.getCore().byId("combobox");
			var activityTypeListBinding = activityTypeCombo.getBinding("items");
			activityTypeListBinding.filter(new Filter({
				filters: [
					new Filter({path: "raufpl", operator: "EQ", value1: filterData.aufpl}),
					new Filter({path: "raplzl", operator: "EQ", value1: filterData.aplzl})
				],
				and: true
			}), "Application");
			activityTypeListBinding.attachEventOnce("change", function(event) {
				var defaultObject = activityTypeListBinding.getContexts().map(function(context) {
					return context.getObject();
				}).find(function(object) {
					return object.default;
				});
				viewModel.setProperty("/Lstar", defaultObject.lstar);
			});
		},
		
        onComment: function () {
			if (!this._oComment) {
				var fragment = sap.ui.xmlfragment("com.ixlog.ui5pscdsconfirmation.view.fragments.Kommentar",this);
				this._oComment = fragment;
				this.getView().addDependent(this._oComment);
			}
			this._oComment.open();
			return this._oComment;
        },	
        
       saveCats: function () {
            this.getView().getModel("confirmView").setProperty("/saveEnabled", false);
            this.getView().getModel("confirmView").setProperty("/busy", true);
            
            
            
            
            var catshours = {
                ltxa1: this.getModel("confirmView").getProperty("/ltxa1"),
                catshours: this.getModel("confirmView").getProperty("/catshours"),
                counter: this.getView().getBindingContext().getProperty("counter"),
                raufpl: this.getView().getBindingContext().getProperty("aufpl"),
                raplzl: this.getView().getBindingContext().getProperty("aplzl"),
                rnplnr: this.getView().getBindingContext().getProperty("aufnr"),
                pernr: this.getView().getBindingContext().getProperty("pernr"),
                vornr: this.getView().getBindingContext().getProperty("vornr"),
                erstm: this.getView().getBindingContext().getProperty("erstm"),
                ersda: this.getView().getBindingContext().getProperty("ersda"),
                lstar: this.getView().getBindingContext().getProperty("lstar")
            };

            var oContext = this.getView().getBindingContext();
            var oModel = this.getView().getModel();
            oModel.createEntry("/ZPSUI5SRVCATS", {
                properties: catshours,
                context: oContext,
                error: function(event) {
                    oModel.resetChanges();
                }
            });
			var confirmation = this.getView().getModel("i18n").getResourceBundle().getText("confirmation");
            oModel.submitChanges({
				success: function (oData, oResponse) {
					var success = oData.__batchResponses.filter(function(response) {
						return (response.response && response.response.statusCode === "201")
							|| (response.__changeResponses && response.__changeResponses.filter(function(r2) {
								return r2.statusCode === "201";
							}).length > 0);
					}).length > 0;
					if (success){	
						MessageToast.show(confirmation);
					} 
				}.bind(this)
            });
       
            this._oCatsDialog.close();
            this.getModel("confirmView").setProperty("/ltxa1", "");
            this.getModel("confirmView").setProperty("/catshours", "");  
            this.getView().getModel("confirmView").setProperty("/busy", false);
        },

	    handleConfirm : function (oEvent) {
            var raufpl = oEvent.getParameter("selectedItem").getBindingContext().getProperty("raufpl");
			console.log(raufpl);
			var lstar = oEvent.getParameter("selectedItem").getBindingContext().getProperty("lstar");
			var lstard = oEvent.getParameter("selectedItem").getBindingContext().getProperty("lstar_description");
			var Lstar =  lstard + ' - ' + lstar;
			var oContext = this.getView().getBindingContext();
			this.getModel("confirmView").setProperty("/Lstar", Lstar, oContext);
	    },
	    
		saveEntries: function (oEvent) {
			this.getView().getModel("confirmView").setProperty("/busy", true);
		    var entity = {
    			aufpl: this.getView().getBindingContext().getProperty("aufpl"),
    			aplzl: this.getView().getBindingContext().getProperty("aplzl"),
    			rueck: this.getView().getBindingContext().getProperty("rueck"),
    			rmzhl: this.getView().getBindingContext().getProperty("rmzhl"),
    			vornr: this.getView().getBindingContext().getProperty("vornr"),
    			aufnr: this.getView().getBindingContext().getProperty("aufnr"),
    			ersda: this.getView().getBindingContext().getProperty("ersda"),
    			erzet: this.getView().getBindingContext().getProperty("erzet"),
    			odaur: this.getView().getBindingContext().getProperty("odaur"),
    			aueru: this.getView().getBindingContext().getProperty("aueru"),
    			lstar: this.getView().getBindingContext().getProperty("lstar")
		    };
     		var oContext = this.getView().getBindingContext();	
			var oModel = this.getView().getModel();
			var _this = this;
			var confirmationSave = this.getView().getModel("i18n").getResourceBundle().getText("confirmationSave");
			var confirmationER = this.getView().getModel("i18n").getResourceBundle().getText("confirmationER");   
            MessageBox.confirm(confirmationSave, {
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        _this.getView().getModel("confirmView").setProperty("/busy", true);
                        var entrycontext = oModel.createEntry("/ZPSUI5SRVCONF", {
                            properties: entity,
                            context: oContext,
                            error: function (error) {
                                oModel.resetChanges(undefined, true);
                                oModel.deleteCreatedEntry(entrycontext);
                            }
                        });
                    
		            oModel.submitChanges({
						success: function (oData, oResponse) {
							_this._getEntries(oData);
							var success = oData.__batchResponses.filter(function(response) {
								return (response.response && response.response.statusCode === "201")
									|| (response.__changeResponses && response.__changeResponses.filter(function(r2) {
										return r2.statusCode === "201";
									}).length > 0);
							}).length > 0;
							if (success){	
								MessageToast.show(confirmationER);
							} 
						}.bind(this)
		            });
                        
                        
                        
                        // oModel.submitChanges({
                        //     success: function (result) {
                        //         _this._getEntries(result);
                        //         MessageToast.show("Der Vorgang wurde endrückgemeldet");
                        //         oModel.updateBindings(true);
                        //         oModel.refresh(true);
                        //     }
                        // });
                    }
                }
            });

            this.getView().getModel("confirmView").setProperty("/busy", false);
            this.getView().getModel("confirmView").setProperty("/saveEnabled", false);
            this.getModel("appView").setProperty("/layout", "TwoColumnsMidExpanded");


            this.getRouter().navTo("object", {
                objectId: this.getView().getBindingContext().getProperty("pernr"),
                objectId1: this.getView().getBindingContext().getProperty("aplzl"),
                objectId2: this.getView().getBindingContext().getProperty("aufpl")
            });
        },

  	        saveComments: function (oEvent) {
	            this.getView().getModel("confirmView").setProperty("/busy", true);
	            var comments = {
	                pstext: this.getModel("confirmView").getProperty("/pstext"),
	                npaufpl: this.getView().getBindingContext().getProperty("aufpl"),
	                npaplzl: this.getView().getBindingContext().getProperty("aplzl"),
	                nptxtky: this.getView().getBindingContext().getProperty("rueck"),
	                tdltime: this.getView().getBindingContext().getProperty("tdltime"),
	                tdldate: this.getView().getBindingContext().getProperty("tdldate")
	            };
	            var oContext = this.getView().getBindingContext();
	            var oModel = this.getView().getModel();
	            var _this = this;
                oModel.createEntry("/ZPSUI5SRVTEXTS", {
                    properties: comments,
                    context: oContext,
                    error: function(event) {
                        oModel.resetChanges();
                    }
                });
                var confirmationps = this.getView().getModel("i18n").getResourceBundle().getText("confirmationps");
                oModel.submitChanges({
                    success: function (result) {
                        _this._getEntries(result);
                        MessageToast.show(confirmationps);
                    }
	            });
	            this.getView().getModel("confirmView").setProperty("/busy", false);
	            this.getView().getModel("confirmView").setProperty("/saveEnabled", false);
	            this._oComment.close();
	            this.getModel("confirmView").setProperty("/pstext", "");
        },
	  	
	  	_getEntries: function(){
	  		
	  		var oContext = this.getView().getBindingContext();	
	  		var _this = this; 
			var promiseA = this._readOData("to_confirmations", {context: oContext}).then(function(result) {
		        return result.results;
		    });
		    var promiseB = this._readOData("to_pstexts", {context: oContext}).then(function(result) {
		        return result.results;
		    });
		    Promise.all([promiseA, promiseB])
		        .then(function(promiseResults) {
		            var aResults = promiseResults[0];
		            var bResults = promiseResults[1];
		            var aTimeline = [];
		            aResults.forEach(function(a) { 
		            	var x = _this.createTlineItemRM(a);
		            	aTimeline.push(x);});
		            bResults.forEach(function(b) { 
		            	var x =	_this.createTlineItemT(b);
		            	aTimeline.push(x);});
		            _this.getModel("confirmView").setProperty("/aTimeline", aTimeline);
		        });
	  	},
	  	
  		createTlineItemRM: function(a) {
	            			var entry = {
	            		   icon: "sap-icon://activity-2",
	            		   title: "Rückmeldung",
						   date: a.ersda,
						   time: a.erzet,
						   userName: a.ernam,
						   text: a.ltxa1};
						   return entry;
						},
						
  		createTlineItemT: function(b) {
                            var entry = {
                           icon: "sap-icon://notes",
                           title: "Notiz",
                           date: b.tdldate,
                           time: b.tdltime,
                           userName: b.pstxthu,
                           text: b.pstext};
                           return entry;
						},
			
	  	
		cancelDialog: function () {
            this._oCatsDialog.close();
			this.getModel().resetChanges();
			this.getModel("confirmView").setProperty("/ltxa1", "");
			this.getModel("confirmView").setProperty("/catshours", "");
			this.getView().getModel("confirmView").setProperty("/saveEnabled", false);
        },
        
		cancelComments: function () {
            this._oComment.close();
            this.getModel().resetChanges();
            this.getModel("confirmView").setProperty("/pstext", "");
            this.getView().getModel("confirmView").setProperty("/saveComment", false);
            this.getView().getModel("confirmView").setProperty("/saveEnabled", false);
        },

        // _readOData: function(url, model, parameters) {
    	_readOData: function(url, parameters) {
            var _parameters = parameters;
            var _this = this;
            if (!_parameters) {
                _parameters = {};
            }
            return this.getModel().metadataLoaded()
                .then(function() {
                    return new Promise(function(resolve, reject) {
                        _parameters.success = resolve;
                        _parameters.error = reject;
                        // _model.read(url, _parameters);
                        _this.getModel().read(url, _parameters);
                    });
                });
        },
   
		onClose : function () {
			this._oUsr00.close();
			this.getModel().resetChanges();
		},
		
		// onConfirmInfoC : function (oEvent) { 
		// 	var usr00 = oEvent.getSource().getBindingContext().getProperty("usr00");
		// 	var aplzl = oEvent.getSource().getBindingContext().getProperty("aplzl");
		// 	var aufpl = oEvent.getSource().getBindingContext().getProperty("aufpl");
		// 	var oModel =  this.getView().getModel();
  //  		oModel.callFunction("/SetUsr00", {
		// 		method: "POST",
		// 		urlParameters: {
		// 			aplzl: aplzl, 
		// 			aufpl: aufpl,
		// 			usr00: usr00
		// 		},
		// 		success: function(oData, oResponse) { 
					
		// 		}.bind(this), 
		// 		error: function(oError){
		// 		}
				
		// 	} );
			
	 //   	this._oUsr00.close();
	    	
		// },
        
        
        
        
		_onObjectMatched : function (oEvent) {
			var sObjectId =  oEvent.getParameter("arguments").objectId;
			var sObjectId1 =  oEvent.getParameter("arguments").objectId1;
			var sObjectId2 =  oEvent.getParameter("arguments").objectId2;
			this.getModel("appView").setProperty("/layout", "ThreeColumnsMidExpanded");
			this.getModel().metadataLoaded().then( function() {
				var sObjectPath = this.getModel().createKey("ZPSUI5SRVOPS", {
					pernr :  sObjectId,
					aplzl :  sObjectId1,
					aufpl :  sObjectId2
				});
				this._bindView("/" + sObjectPath);
			}.bind(this));
			
			
		},
		
		handleValidationError: function(oEvent) {
			var propE = this._getProperty(oEvent);
			if (!this._validations) {
				this._validations = {};
			}
			this._validations[propE] = true;
            this.getView().getModel("confirmView").setProperty("/hasValidationErrors", true);
            this.getView().getModel("confirmView").setProperty("/saveEnabled", false); 
		},
		
		handleValidationSuccess: function(oEvent) {
			var propS = this._getProperty(oEvent);
			if (!this._validations) {
				this._validations = {};
			}
			delete this._validations[propS];
			var hasValidationErrors = Object.keys(this._validations).length > 0;
			var viewModel = this.getView().getModel("confirmView");
			this.getView().getModel("confirmView").setProperty("/hasValidationErrors", hasValidationErrors);
			this.getView().getModel("confirmView").setProperty("/saveEnabled", !hasValidationErrors && viewModel.getProperty("/valid")); 
			this.getView().getModel("confirmView").setProperty("/saveComment", !hasValidationErrors && viewModel.getProperty("/valid")); 
		},
       
        _getProperty: function(event) {
            var aBindingParts = event.getSource().getBinding(event.getParameter("property")).getPath().split("/");
            return aBindingParts[aBindingParts.length - 1];
            
        },
		
        onChange: function(oControlEvent){
        	var catshours = oControlEvent.getSource().getModel("confirmView").getProperty("/catshours");
        	var ltxa1 = oControlEvent.getSource().getModel("confirmView").getProperty("/ltxa1");
    	  	if(catshours > 0 && ltxa1){
				this.getView().getModel("confirmView").setProperty("/valid", true);
    		} else {
   				this.getView().getModel("confirmView").setProperty("/valid", false);
        	} 
        	this.getView().getModel("confirmView").setProperty("/saveEnabled", 
        		this.getView().getModel("confirmView").getProperty("/valid") 
        			&& !this.getView().getModel("confirmView").getProperty("/hasValidationErrors"));
        },
        
        onChangeComment: function(oEvent){
        	var pstext = oEvent.getSource().getModel("confirmView").getProperty("/pstext");
        
    	  	if(pstext){
				this.getView().getModel("confirmView").setProperty("/valid", true);
    		} else {
   				this.getView().getModel("confirmView").setProperty("/valid", false);
        	} 
        	this.getView().getModel("confirmView").setProperty("/saveComment", 
        		this.getView().getModel("confirmView").getProperty("/valid") 
        			&& !this.getView().getModel("confirmView").getProperty("/hasValidationErrors"));
        },

		_bindView : function (sObjectPath) {
			// Set busy indicator during view binding
			var oViewModel = this.getModel("confirmView");

			// If the view was not bound yet its not busy, only if the binding requests data it is set to busy again
			oViewModel.setProperty("/busy", false);
            var _this =  this;
			this.getView().bindElement({
				path : sObjectPath,
				events: {
					change : this._onBindingChange.bind(this),
					dataRequested : function () {
						oViewModel.setProperty("/busy", true);
					},
					dataReceived: function () {
						oViewModel.setProperty("/busy", false);
					}
				}
			});
		},

		_onBindingChange : function () {
			var oView = this.getView(),
				oElementBinding = oView.getElementBinding();

			// No data for the binding
			if (!oElementBinding.getBoundContext()) {
				this.getRouter().getTargets().display("not found");
				// if object could not be found, the selection in the master list
				// does not make sense anymore.
				this.getOwnerComponent().oListSelector.clearMasterListSelection();
				return;
			}
			
			this._getEntries();
		},

		_onMetadataLoaded : function () {
			// Store original busy indicator delay for the detail view
			var iOriginalViewBusyDelay = this.getView().getBusyIndicatorDelay(),
				oViewModel = this.getModel("confirmView");

			// Make sure busy indicator is displayed immediately when
			// detail view is displayed for the first time
			oViewModel.setProperty("/delay", 0);

			// Binding the view will set it to not busy - so the view is always busy if it is not bound
			oViewModel.setProperty("/busy", true);
			// Restore original busy indicator delay for the detail view
			oViewModel.setProperty("/delay", iOriginalViewBusyDelay);
		},

		/**
		 * Set the full screen mode to false and navigate to master page
		 */
		onCloseConfirmPress: function () {
			this.getModel("appView").setProperty("/layout", "TwoColumnsMidExpanded");
		}
	});

});