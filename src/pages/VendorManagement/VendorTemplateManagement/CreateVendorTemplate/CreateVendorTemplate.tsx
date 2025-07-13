import { BsChevronCompactRight, BsFillTrash3Fill, BsThreeDotsVertical } from "react-icons/bs";
import { useNavigate, useParams } from "react-router-dom";
import createTemplateBtn from '../../../../assets/addaction-btn.png';
import './CreateVendorTemplate.scss';
import { DragDropContext, Draggable, DropResult, Droppable } from "react-beautiful-dnd";
import { useCallback, useState } from "react";
import DynamicDropdown from "../../../../components/DynamicDropdown/DynamicDropdown";
import SubmitButton from "../../../../components/SubmitButton/SubmitButton";
import toast from "react-hot-toast";
import VendorTemplateManagementService from "../../../../services/VendorTemplateManagement.service";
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

const CreateVendorTemplate: React.FC = () => {
  const [items, setItems] = useState<Item[]>(getItems(0));
  const [isDisabled, setIsDisabled] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const navigate = useNavigate();

  // Default vendor fields toggles
  const [isName, setIsName] = useState(true);
  const [isCompanyName, setIsCompanyName] = useState(true);
  const [isContactPerson, setIsContactPerson] = useState(true);
  const [isEmail, setIsEmail] = useState(true);
  const [isPhone, setIsPhone] = useState(true);
  const [isAddress, setIsAddress] = useState(true);
  const [isStatus, setIsStatus] = useState(true);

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
    setIsName(true);
    setIsCompanyName(true);
    setIsContactPerson(true);
    setIsEmail(true);
    setIsPhone(true);
    setIsAddress(true);
    setIsStatus(true);
  };

  const discardAllChanges = () => {
    discardForm();
    navigate('/vendor-template-management');
  };

  const validateActions = () => {
    const allItemsValid = items.every(item => 
      item.columnName !== '' && 
      item.columnType !== '' && 
      (item.columnType !== "select" && item.columnType !== "radio" || item.columnAttributes.length > 0) && 
      item.columnName !== "Name" && 
      item.columnName !== "Company Name" && 
      item.columnName !== "Contact Person" && 
      item.columnName !== "Email" && 
      item.columnName !== "Phone" && 
      item.columnName !== "Address" && 
      item.columnName !== "Status"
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
      name_is_active: isName,
      company_name_is_active: isCompanyName,
      contact_person_is_active: isContactPerson,
      email_is_active: isEmail,
      phone_is_active: isPhone,
      address_is_active: isAddress,
      status_is_active: isStatus,
      attributes: attributesArray
    };

    console.log("Template data to submit:", templateData);
    
    setIsDisabled(true);
    
    try {
      const response = await VendorTemplateManagementService.createVendorTemplate(templateData);
      
      if (response.status === 100) {
        toast.success("Successfully created vendor template");
        discardForm();
        navigate('/vendor-template-management');
      } else {
        toast.error("Error creating vendor template: " + response.message);
      }
    } catch (error) {
      toast.error("Error creating vendor template");
      console.error("Error creating vendor template:", error);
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
        <p onClick={() => navigate('/vendor-template-management')} className="breadcrumb ps-2 pe-2">Vendor Template Management</p>
        <BsChevronCompactRight />
        <p className="breadcrumb ps-2">Create Vendor Template</p>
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
                name="Name"
                type="Short Text"
                description="Vendor name"
                isActive={isName}
                onChange={() => setIsName(!isName)}
              />

              <DefaultField
                name="Company Name"
                type="Short Text"
                description="Company name"
                isActive={isCompanyName}
                onChange={() => setIsCompanyName(!isCompanyName)}
              />

              <DefaultField
                name="Contact Person"
                type="Short Text"
                description="Contact person name"
                isActive={isContactPerson}
                onChange={() => setIsContactPerson(!isContactPerson)}
              />

              <DefaultField
                name="Email"
                type="Email"
                description="Email address"
                isActive={isEmail}
                onChange={() => setIsEmail(!isEmail)}
              />

              <DefaultField
                name="Phone"
                type="Phone"
                description="Phone number"
                isActive={isPhone}
                onChange={() => setIsPhone(!isPhone)}
              />

              <DefaultField
                name="Address"
                type="Long Text"
                description="Address"
                isActive={isAddress}
                onChange={() => setIsAddress(!isAddress)}
              />

              <DefaultField
                name="Status"
                type="Dropdown"
                description="Active / Inactive"
                isActive={isStatus}
                onChange={() => setIsStatus(!isStatus)}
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

export default CreateVendorTemplate; 