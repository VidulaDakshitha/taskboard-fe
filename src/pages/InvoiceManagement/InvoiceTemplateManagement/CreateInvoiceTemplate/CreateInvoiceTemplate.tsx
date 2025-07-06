import { BsChevronCompactRight, BsFillTrash3Fill, BsThreeDotsVertical } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import createTemplateBtn from '../../../../assets/addaction-btn.png';
import './CreateInvoiceTemplate.scss';
import { DragDropContext, Draggable, DropResult, Droppable } from "react-beautiful-dnd";
import { useCallback, useState } from "react";
import DynamicDropdown from "../../../../components/DynamicDropdown/DynamicDropdown";
import SubmitButton from "../../../../components/SubmitButton/SubmitButton";
import toast from "react-hot-toast";
import NotificationModal from "../../../../components/ConfirmationModal/ConfirmationModal";

interface Item {
    id: string;
    columnName: string;
    columnType: string;
    columnAttributes: Array<any>;
    toggleValue: boolean;
}

const getItems = (count: number): Item[] => 
  Array.from({ length: count }, (_, k) => ({
    id: `item-${k}`,
    columnName: '',
    columnType: '',
    columnAttributes: [],
    toggleValue: true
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
    const navigate = useNavigate();

    // Default invoice fields with toggle states
    const [isInvoiceNumber, setIsInvoiceNumber] = useState(true);
    const [isDate, setIsDate] = useState(true);
    const [isDueDate, setIsDueDate] = useState(true);
    const [isVendor, setIsVendor] = useState(true);
    const [isDescription, setIsDescription] = useState(true);
    const [isQuantity, setIsQuantity] = useState(true);
    const [isUnitPrice, setIsUnitPrice] = useState(true);
    const [isTotalAmount, setIsTotalAmount] = useState(true);
    const [isTax, setIsTax] = useState(true);
    const [isPaymentTerms, setIsPaymentTerms] = useState(false);
    const [isNotes, setIsNotes] = useState(false);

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
                toggleValue: true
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
        setIsInvoiceNumber(true);
        setIsDate(true);
        setIsDueDate(true);
        setIsVendor(true);
        setIsDescription(true);
        setIsQuantity(true);
        setIsUnitPrice(true);
        setIsTotalAmount(true);
        setIsTax(true);
        setIsPaymentTerms(false);
        setIsNotes(false);
    };

    const discardAllChanges = () => {
        discardForm();
        navigate('/template-management');
    };

    const validateActions = () => {
        const reservedNames = [
            'Invoice Number', 'Date', 'Due Date', 'Vendor', 'Description', 
            'Quantity', 'Unit Price', 'Total Amount', 'Tax', 'Payment Terms', 'Notes'
        ];
        
        const allItemsValid = items.every(item => 
            item.columnName !== '' && 
            item.columnType !== '' && 
            (item.columnType !== "multiple" && item.columnType !== "radio" || item.columnAttributes.length > 0) && 
            !reservedNames.includes(item.columnName)
        );
        return allItemsValid;
    };

    const submitData = async () => {
        if (!templateName.trim()) {
            return toast.error("Template name is required");
        }

        if (!validateActions()) {
            return toast.error("All additional columns added should be filled and they shouldn't have same names as defined fields");
        }

        const valuesArray = items.map(item => ({
            name: item.columnName,
            type: item.columnType,
            options: item.columnType === "multiple" || item.columnType === "radio" ? item.columnAttributes : [],
            is_active: item.toggleValue ? 1 : 0
        }));

        let templateData = {
            name: templateName,
            invoice_number_is_active: isInvoiceNumber,
            date_is_active: isDate,
            due_date_is_active: isDueDate,
            vendor_is_active: isVendor,
            description_is_active: isDescription,
            quantity_is_active: isQuantity,
            unit_price_is_active: isUnitPrice,
            total_amount_is_active: isTotalAmount,
            tax_is_active: isTax,
            payment_terms_is_active: isPaymentTerms,
            notes_is_active: isNotes,
            is_active: true,
            attributes: valuesArray
        };

        console.log('Invoice Template Data:', templateData);
        
        // TODO: Replace with actual API call
        setIsDisabled(true);
        
        // Simulate API call
        setTimeout(() => {
            setIsDisabled(false);
            toast.success("Successfully created invoice template");
            discardForm();
            navigate('/template-management');
        }, 1000);
    };

    return (
        <div className='main-content fade-in'>
            <div className="d-flex">
                <p className="breadcrumb pe-2">Invoice Management</p>
                <BsChevronCompactRight/>
                <p onClick={() => navigate('/template-management')} className="breadcrumb ps-2 pe-2">Invoice Template</p>
                <BsChevronCompactRight/>
                <p className="breadcrumb ps-2">Create Template</p>
            </div>

            <div className="pb-3 pt-3">
                <label className="checklist-labels">Template Name <span style={{color:'red'}}>*</span></label>
                <input 
                    onChange={(e) => setTemplateName(e.target.value)} 
                    value={templateName} 
                    className="mt-1 checklist-input" 
                    placeholder="Enter the template name"
                />
            </div>

            <div className="mt-3">
                <div className="template-content">
                    <p className="field-header">Default Invoice Fields</p>
                    
                    <DragDropContext onDragEnd={onDragEnd}>
                        <Droppable droppableId="droppable">
                            {(provided, snapshot) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    style={getListStyle(snapshot.isDraggingOver)}
                                >
                                    <div className="m-3">
                                        {/* Default Invoice Fields */}
                                        <DefaultField 
                                            name="Invoice Number"
                                            type="Short Text"
                                            description="Auto-generated"
                                            isActive={isInvoiceNumber}
                                            onChange={() => setIsInvoiceNumber(!isInvoiceNumber)}
                                        />
                                        
                                        <DefaultField 
                                            name="Date"
                                            type="Date"
                                            description="Not applicable"
                                            isActive={isDate}
                                            onChange={() => setIsDate(!isDate)}
                                        />
                                        
                                        <DefaultField 
                                            name="Due Date"
                                            type="Date"
                                            description="Not applicable"
                                            isActive={isDueDate}
                                            onChange={() => setIsDueDate(!isDueDate)}
                                        />
                                        
                                        <DefaultField 
                                            name="Vendor"
                                            type="Dropdown"
                                            description="From Vendor List"
                                            isActive={isVendor}
                                            onChange={() => setIsVendor(!isVendor)}
                                        />
                                        
                                        <DefaultField 
                                            name="Description"
                                            type="Long Text"
                                            description="Not applicable"
                                            isActive={isDescription}
                                            onChange={() => setIsDescription(!isDescription)}
                                        />
                                        
                                        <DefaultField 
                                            name="Quantity"
                                            type="Number"
                                            description="Not applicable"
                                            isActive={isQuantity}
                                            onChange={() => setIsQuantity(!isQuantity)}
                                        />
                                        
                                        <DefaultField 
                                            name="Unit Price"
                                            type="Currency"
                                            description="Not applicable"
                                            isActive={isUnitPrice}
                                            onChange={() => setIsUnitPrice(!isUnitPrice)}
                                        />
                                        
                                        <DefaultField 
                                            name="Total Amount"
                                            type="Currency"
                                            description="Auto-calculated"
                                            isActive={isTotalAmount}
                                            onChange={() => setIsTotalAmount(!isTotalAmount)}
                                        />
                                        
                                        <DefaultField 
                                            name="Tax"
                                            type="Percentage"
                                            description="Not applicable"
                                            isActive={isTax}
                                            onChange={() => setIsTax(!isTax)}
                                        />
                                        
                                        <DefaultField 
                                            name="Payment Terms"
                                            type="Short Text"
                                            description="Not applicable"
                                            isActive={isPaymentTerms}
                                            onChange={() => setIsPaymentTerms(!isPaymentTerms)}
                                        />
                                        
                                        <DefaultField 
                                            name="Notes"
                                            type="Long Text"
                                            description="Not applicable"
                                            isActive={isNotes}
                                            onChange={() => setIsNotes(!isNotes)}
                                        />
                                    </div>

                                    {/* Dynamic Fields Section */}
                                    <div className="mt-4">
                                        <p className="field-header">Additional Fields</p>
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
                                                                    <option value="short">Short Text</option>
                                                                    <option value="long">Long Text</option>
                                                                    <option value="multiple">Multiple Choice</option>
                                                                    <option value="radio">Radio Option</option>
                                                                    <option value="attachment">File Upload</option>
                                                                    <option value="number">Number</option>
                                                                    <option value="date">Date</option>
                                                                    <option value="currency">Currency</option>
                                                                </select>
                                                            </div>

                                                            <div className="col-6 col-md-3 col-lg-3 d-flex mt-3 mt-md-0 mt-lg-0">
                                                                {(item.columnType === "multiple" || item.columnType === "radio") ? 
                                                                    <DynamicDropdown onOptionsChange={(newOptions: any) => updateItem(index, 'columnAttributes', newOptions)} /> : 
                                                                    <input 
                                                                        placeholder="Enter column name" 
                                                                        className="checklist-input me-1"  
                                                                        value={'Not applicable'} 
                                                                        disabled 
                                                                    />
                                                                }
                                                            </div>

                                                            <div className="col-6 col-md-2 col-lg-2 d-flex justify-content-center align-items-center toggle-background mt-3 mt-md-0 mt-lg-0">
                                                                <div className="form-check form-switch">
                                                                    <label className='active-txt'>Active</label>
                                                                    <input 
                                                                        checked={item.toggleValue} 
                                                                        className="form-check-input active-user" 
                                                                        type="checkbox" 
                                                                        role="switch" 
                                                                        onChange={(e) => updateItem(index, 'toggleValue', e.target.checked)}
                                                                    />
                                                                </div>
                                                            </div>

                                                            <div className="col-1 d-flex align-items-center" style={{cursor:'pointer'}}>
                                                                {items.length > 0 && <span onClick={() => removeItem(index)}><BsFillTrash3Fill/></span>}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                    </div>
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </DragDropContext>

                    <div className="d-flex justify-content-between pt-3">
                        <button 
                            type="button" 
                            className="create-action-btn" 
                            onClick={addItem}
                        > 
                            <span className='pe-2'><img src={createTemplateBtn} /></span>
                            Add Field
                        </button>
                    </div>

                    <div className="d-flex justify-content-end pt-4">
                        <button 
                            type="button" 
                            className="discard-btn me-3" 
                            onClick={toggleDiscardModal}
                        >
                            Discard
                        </button>
                        <SubmitButton 
                            buttonText="Create Template" 
                            isDisabled={isDisabled} 
                            onClickHandler={submitData}
                            classname="submit-button"
                            is_loading={isDisabled}
                        />
                    </div>
                </div>
            </div>

            <NotificationModal
                show={discardShow}
                toggleModal={toggleDiscardModal}
                title="Discard Changes"
                is_title={true}
            >
                <p className='delete-confirmation'>Are you sure you want to discard all changes? This action cannot be undone.</p>
                
                <div className='d-flex justify-content-center'>
                    <button onClick={discardAllChanges} className="delete-btn-confirm me-3 mt-3">Yes</button>
                    <button onClick={toggleDiscardModal} className="no-btn-confirm me-3 mt-3">No</button>
                </div>
            </NotificationModal>
        </div>
    );
};

// Helper component for default fields
const DefaultField: React.FC<{
    name: string;
    type: string;
    description: string;
    isActive: boolean;
    onChange: () => void;
}> = ({ name, type, description, isActive, onChange }) => (
    <div className="row mb-4">
        <div className="col-6 col-md-4 col-lg-4 d-flex">
            <div className="d-flex justify-content-center align-items-center pe-2">
                <BsThreeDotsVertical style={{color:'transparent'}}/>
            </div>
            <input 
                className="checklist-input me-1" 
                value={name} 
                disabled 
            />
        </div>
        <div className="col-6 col-md-3 col-lg-3 mt-0 mt-md-0 mt-lg-0">
            <input 
                className="checklist-input me-1" 
                value={type} 
                disabled 
            />
        </div>
        <div className="col-6 col-md-3 col-lg-3 d-flex mt-3 mt-md-0 mt-lg-0">
            <input 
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
);

export default CreateInvoiceTemplate; 