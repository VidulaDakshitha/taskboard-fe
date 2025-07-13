import { BsChevronCompactRight, BsFillTrash3Fill, BsThreeDotsVertical } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import createTemplateBtn from '../../../../assets/addaction-btn.png';
import './CreateInvoiceTemplate.scss';
import { DragDropContext, Draggable, DropResult, Droppable } from "react-beautiful-dnd";
import { useCallback, useState } from "react";
import DynamicDropdown from "../../../../components/DynamicDropdown/DynamicDropdown";
import SubmitButton from "../../../../components/SubmitButton/SubmitButton";
import toast from "react-hot-toast";
import InvoiceTemplateManagementService from "../../../../services/InvoiceTemplateManagement.service";
import NotificationModal from "../../../../components/ConfirmationModal/ConfirmationModal";

interface Item {
  id: string;
  columnName: string;
  columnType: string;
  columnAttributes: Array<any>;
  toggleValue: boolean;
  placeholder: string;
  helpText: string;
  isRequired: boolean;
}

const getItems = (count: number): Item[] => 
  Array.from({ length: count }, (_, k) => ({
    id: `item-${k}`,
    columnName: '',
    columnType: '',
    columnAttributes: [],
    toggleValue: true,
    placeholder: '',
    helpText: '',
    isRequired: false
  }));

const reorder = (list: Item[], startIndex: number, endIndex: number): Item[] => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
};

const grid: number = 8;

const getItemStyle = (isDragging: boolean, draggableStyle: any): React.CSSProperties => ({
  userSelect: 'none',
  padding: grid * 2,
  margin: `0 0 ${grid}px 0`,
  background: isDragging ? 'lightgreen' : 'transparent',
  ...draggableStyle,
});

const getListStyle = (isDraggingOver: boolean): React.CSSProperties => ({
  background: isDraggingOver ? 'lightblue' : '#F6F6F6',
  padding: grid,
  width: "100%",
});

const CreateInvoiceTemplate: React.FC = () => {
  const [items, setItems] = useState<Item[]>(getItems(0));
  const [isDisabled, setIsDisabled] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const navigate = useNavigate();

  // Default invoice fields toggles
  const [isInvoiceNumber, setIsInvoiceNumber] = useState(true);
  const [isDescription, setIsDescription] = useState(true);
  const [isAmount, setIsAmount] = useState(true);
  const [isCurrency, setIsCurrency] = useState(true);
  const [isInvoiceDate, setIsInvoiceDate] = useState(true);
  const [isDueDate, setIsDueDate] = useState(true);
  const [isPaidDate, setIsPaidDate] = useState(true);
  const [isStatus, setIsStatus] = useState(true);
  const [isPaymentMethod, setIsPaymentMethod] = useState(true);
  const [isPaymentReference, setIsPaymentReference] = useState(true);
  const [isNotes, setIsNotes] = useState(true);

  const [discardShow, setDiscardModalShow] = useState(false);
  const toggleDiscardModal = () => setDiscardModalShow(!discardShow);

  const onDragEnd = useCallback((result: DropResult) => {
    if (!result.destination) {
      return;
    }

    const reorderedItems = reorder(
      items,
      result.source.index,
      result.destination.index
    );

    setItems(reorderedItems);
  }, [items]);

  const removeItem = (index: any) => {
    setItems(prevItems => prevItems.filter((_, i) => i !== index));
  };

  const addItem = () => {
    if (validateActions()) {
      const newItem = {
        id: `item-${items.length}`,
        columnName: '',
        columnType: '',
        columnAttributes: [],
        toggleValue: true,
        placeholder: '',
        helpText: '',
        isRequired: false
      };
      setItems([...items, newItem]);
    } else {
      toast.error("All additional columns added should be filled and they shouldn't have same names as defined fields");
    }
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const discardForm = () => {
    setItems([]);
    setTemplateName('');
    setTemplateDescription('');
    setIsInvoiceNumber(true);
    setIsDescription(true);
    setIsAmount(true);
    setIsCurrency(true);
    setIsInvoiceDate(true);
    setIsDueDate(true);
    setIsPaidDate(true);
    setIsStatus(true);
    setIsPaymentMethod(true);
    setIsPaymentReference(true);
    setIsNotes(true);
  };

  const discardAllChanges = () => {
    discardForm();
    navigate('/invoice-template-management');
  };

  const validateActions = () => {
    const allItemsValid = items.every(item => 
      item.columnName !== '' && 
      item.columnType !== '' && 
      (item.columnType !== "select" && item.columnType !== "radio" || item.columnAttributes.length > 0) && 
      item.columnName !== "Invoice Number" && 
      item.columnName !== "Description" && 
      item.columnName !== "Amount" && 
      item.columnName !== "Currency" && 
      item.columnName !== "Invoice Date" && 
      item.columnName !== "Due Date" && 
      item.columnName !== "Paid Date" && 
      item.columnName !== "Status" && 
      item.columnName !== "Payment Method" && 
      item.columnName !== "Payment Reference" && 
      item.columnName !== "Notes"
    );
    return allItemsValid;
  };

  const submitData = async () => {
    if (!templateName.trim()) {
      return toast.error("Template name is required");
    }

    if (!templateDescription.trim()) {
      return toast.error("Template description is required");
    }

    if (!validateActions()) {
      return toast.error("All additional columns added should be filled and they shouldn't have same names as defined fields");
    }

    const attributesArray = items.map((item, index) => ({
      name: item.columnName,
      field_type: item.columnType,
      is_required: item.isRequired,
      is_active: item.toggleValue,
      placeholder: item.placeholder,
      help_text: item.helpText,
      sort_order: index + 1,
      options: item.columnType === "select" || item.columnType === "radio" ? 
        item.columnAttributes.map((attr: any, optIndex: number) => ({
          name: attr.name,
          value: attr.value,
          is_active: true,
          sort_order: optIndex + 1
        })) : []
    }));

    const templateData = {
      name: templateName,
      description: templateDescription,
      is_active: true,
      invoice_number_is_active: isInvoiceNumber,
      description_is_active: isDescription,
      amount_is_active: isAmount,
      currency_is_active: isCurrency,
      invoice_date_is_active: isInvoiceDate,
      due_date_is_active: isDueDate,
      paid_date_is_active: isPaidDate,
      status_is_active: isStatus,
      payment_method_is_active: isPaymentMethod,
      payment_reference_is_active: isPaymentReference,
      notes_is_active: isNotes,
      attributes: attributesArray
    };

    console.log("Template data to submit:", templateData);
    
    setIsDisabled(true);
    
    try {
      const response = await InvoiceTemplateManagementService.createInvoiceTemplate(templateData);
      
      if (response.status === 100) {
        toast.success("Successfully created invoice template");
        discardForm();
        navigate('/invoice-template-management');
      } else {
        toast.error("Error creating invoice template: " + response.message);
      }
    } catch (error) {
      toast.error("Error creating invoice template");
      console.error("Error creating invoice template:", error);
    } finally {
      setIsDisabled(false);
    }
  };

  const DefaultField = ({ name, type, description, isActive, onChange }: any) => (
    <div className="m-3">
      <div className="row mb-4">
        <div className="col-6 col-md-4 col-lg-4 d-flex">
          <div className="d-flex justify-content-center align-items-center pe-2">
            <BsThreeDotsVertical style={{ color: 'transparent' }} />
          </div>
          <input
            placeholder="Enter column name"
            className="checklist-input me-1"
            value={name}
            disabled
          />
        </div>

        <div className="col-6 col-md-3 col-lg-3 mt-0 mt-md-0 mt-lg-0">
          <input
            placeholder="Enter column type"
            className="checklist-input me-1"
            value={type}
            disabled
          />
        </div>

        <div className="col-6 col-md-3 col-lg-3 d-flex mt-3 mt-md-0 mt-lg-0">
          <input
            placeholder="Enter column description"
            className="checklist-input me-1"
            value={description}
            disabled
          />
        </div>

        <div className="col-6 col-md-2 col-lg-2 d-flex justify-content-center align-items-center toggle-background mt-3 mt-md-0 mt-lg-0">
          <div className="form-check form-switch">
            <label className='active-txt'>Active</label>
            <input
              checked={isActive}
              onChange={onChange}
              className="form-check-input active-user"
              type="checkbox"
              role="switch"
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className='main-content fade-in'>
      <div className="d-flex">
        <p className="breadcrumb pe-2">Ledger Board</p>
        <BsChevronCompactRight />
        <p onClick={() => navigate('/invoice-template-management')} className="breadcrumb ps-2 pe-2">Invoice Template Management</p>
        <BsChevronCompactRight />
        <p className="breadcrumb ps-2">Create Invoice Template</p>
      </div>

      {/* Template Name and Description */}
      <div className="row mb-4">
        <div className="col-12 col-md-6 col-lg-6">
          <label className="checklist-labels">Template Name <span style={{ color: 'red' }}>*</span></label>
          <input
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            className="checklist-input"
            placeholder="Enter template name"
          />
        </div>
        <div className="col-12 col-md-6 col-lg-6">
          <label className="checklist-labels">Template Description <span style={{ color: 'red' }}>*</span></label>
          <input
            value={templateDescription}
            onChange={(e) => setTemplateDescription(e.target.value)}
            className="checklist-input"
            placeholder="Enter template description"
          />
        </div>
      </div>

      <div className="mb-3">
        <button onClick={addItem} type="button" className="create-template-btn">
          <span className='pe-2'><img src={createTemplateBtn} /></span>
          Add New Column
        </button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="droppable">
          {(provided, snapshot) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              style={getListStyle(snapshot.isDraggingOver)}
            >
              {/* Default Fields */}
              <DefaultField
                name="Invoice Number"
                type="Short Text"
                description="Invoice number"
                isActive={isInvoiceNumber}
                onChange={() => setIsInvoiceNumber(!isInvoiceNumber)}
              />

              <DefaultField
                name="Description"
                type="Long Text"
                description="Invoice description"
                isActive={isDescription}
                onChange={() => setIsDescription(!isDescription)}
              />

              <DefaultField
                name="Amount"
                type="Decimal"
                description="Invoice amount"
                isActive={isAmount}
                onChange={() => setIsAmount(!isAmount)}
              />

              <DefaultField
                name="Currency"
                type="Dropdown"
                description="USD / EUR / GBP"
                isActive={isCurrency}
                onChange={() => setIsCurrency(!isCurrency)}
              />

              <DefaultField
                name="Invoice Date"
                type="Date"
                description="Invoice date"
                isActive={isInvoiceDate}
                onChange={() => setIsInvoiceDate(!isInvoiceDate)}
              />

              <DefaultField
                name="Due Date"
                type="Date"
                description="Due date"
                isActive={isDueDate}
                onChange={() => setIsDueDate(!isDueDate)}
              />

              <DefaultField
                name="Paid Date"
                type="Date"
                description="Paid date"
                isActive={isPaidDate}
                onChange={() => setIsPaidDate(!isPaidDate)}
              />

              <DefaultField
                name="Status"
                type="Dropdown"
                description="Open / Paid / Cancelled"
                isActive={isStatus}
                onChange={() => setIsStatus(!isStatus)}
              />

              <DefaultField
                name="Payment Method"
                type="Short Text"
                description="Payment method"
                isActive={isPaymentMethod}
                onChange={() => setIsPaymentMethod(!isPaymentMethod)}
              />

              <DefaultField
                name="Payment Reference"
                type="Short Text"
                description="Payment reference"
                isActive={isPaymentReference}
                onChange={() => setIsPaymentReference(!isPaymentReference)}
              />

              <DefaultField
                name="Notes"
                type="Long Text"
                description="Additional notes"
                isActive={isNotes}
                onChange={() => setIsNotes(!isNotes)}
              />

              {/* Dynamic Custom Fields */}
              {items.map((item, index) => (
                <Draggable key={item.id} draggableId={item.id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      style={getItemStyle(
                        snapshot.isDragging,
                        provided.draggableProps.style
                      )}
                    >
                      <div className="row justify-content-around">
                        <div className="col-6 col-md-4 col-lg-4 d-flex">
                          <div className="d-flex justify-content-center align-items-center pe-2">
                            <BsThreeDotsVertical />
                          </div>
                          <input
                            placeholder="Enter column name"
                            className="checklist-input me-1"
                            value={item.columnName}
                            onChange={(e) => updateItem(index, 'columnName', e.target.value)}
                          />
                        </div>

                        <div className="col-6 col-md-3 col-lg-3 mt-0 mt-md-0 mt-lg-0">
                          <select
                            className="checklist-select"
                            value={item.columnType}
                            onChange={(e) => updateItem(index, 'columnType', e.target.value)}
                          >
                            <option value="">Select Type</option>
                            <option value="text">Short Text</option>
                            <option value="textarea">Long Text</option>
                            <option value="select">Dropdown</option>
                            <option value="radio">Radio Button</option>
                            <option value="boolean">Yes/No</option>
                            <option value="decimal">Decimal</option>
                            <option value="url">URL</option>
                            <option value="date">Date</option>
                            <option value="phone">Phone</option>
                          </select>
                        </div>

                        <div className="col-6 col-md-3 col-lg-3 d-flex mt-3 mt-md-0 mt-lg-0">
                          {(item.columnType === "select" || item.columnType === "radio") ? (
                            <DynamicDropdown
                              onOptionsChange={(newOptions: any) => updateItem(index, 'columnAttributes', newOptions)}
                            />
                          ) : (
                            <input
                              placeholder="Enter help text"
                              className="checklist-input me-1"
                              value={item.helpText}
                              onChange={(e) => updateItem(index, 'helpText', e.target.value)}
                            />
                          )}
                        </div>

                        <div className={`col-6 justify-content-between col-md-2 col-lg-2 mt-3 mt-md-0 mt-lg-0 ${items.length > 1 ? 'd-flex' : ''}`}>
                          <div className="d-flex justify-content-center align-items-center toggle-background p-2">
                            <div className="form-check form-switch">
                              <label className='active-txt'>Active</label>
                              <input
                                checked={item.toggleValue}
                                className="form-check-input active-user"
                                type="checkbox"
                                role="switch"
                                id={`flexSwitchCheckDefault-${index}`}
                                onChange={(e) => updateItem(index, 'toggleValue', e.target.checked)}
                              />
                            </div>
                          </div>

                          {items.length > 1 && (
                            <div className="d-flex align-items-center" style={{ cursor: 'pointer' }}>
                              <span onClick={() => removeItem(index)}>
                                <BsFillTrash3Fill />
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <div className="pt-3 pb-4 d-flex justify-content-end">
        <button onClick={toggleDiscardModal} className="discard-btn me-3">Discard</button>
        <SubmitButton
          isDisabled={isDisabled}
          buttonText="Save"
          onClickHandler={submitData}
          is_loading={isDisabled}
          classname="editsave-btn"
        />
      </div>

      <NotificationModal
        show={discardShow}
        toggleModal={toggleDiscardModal}
        title="Discard Changes"
      >
        <p className='delete-confirmation'>Are you sure you want to discard all changes?</p>
        <div className='d-flex justify-content-center'>
          <button onClick={discardAllChanges} className="delete-btn-confirm me-3 mt-3">Yes</button>
          <button onClick={toggleDiscardModal} className="no-btn-confirm me-3 mt-3">No</button>
        </div>
      </NotificationModal>
    </div>
  );
};

export default CreateInvoiceTemplate; 