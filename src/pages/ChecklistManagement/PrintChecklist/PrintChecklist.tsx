import "./PrintChecklist.scss";
import checklistbtn from '../../../assets/checklist-btn.png'
import { useNavigate, useParams } from "react-router-dom";
import { GetChecklistByIdApi, getChecklistExcelApi } from "../../../services/ChecklistManagement.service";
import { useEffect, useState } from "react";
import { PDFDownloadLink, PDFViewer, pdf } from '@react-pdf/renderer';
import PrintDocument from "./PrintDocument";
import exportToExcel from "../../../utils/excel_export";
import { GetTemplateByIdApi } from "../../../services/TemplateManagement.service";
import ReusableModal from "../../../components/Modal/Modal";
import DynamicInput from "../DynamicInput/DynamicInput";

const valueMapping2:any = {
    in_progress: 'In Progress',
    open: 'Open',
    complete: 'Complete',
    Active: 'Active',
    InActive: 'In Active' 
  };

  interface Item {
    id: string;
    content: string;
    inputValue: string;
    category: string;
    selectValue: string;
    toggleValue: boolean;
  }
  
  const getItems = (count: number): Item[] => 
    Array.from({ length: count }, (_, k) => ({
      id: `item-${k}`,
      content: `item ${k}`,
      inputValue: '',
      category: '',
      selectValue: '',
      toggleValue: true,
    }));
  
const PrintChecklist:React.FC =()=>{
    const [items, setItems] = useState<Item[]>(getItems(1));

    const [templateData, setTemplateData] = useState<any>();

    const [dataType, setDataType] = useState('');
    const [rowid, setRowId] = useState('');
    const [attributeName, setAttributeName] = useState('');
    const [attributeId, setAttributeId] = useState('');
    const [options, setOptions] = useState<any>([]);
    const [dataValue, setDataValue] = useState('');
    const [propertyModalShow, setPropertyModalShow] = useState(false);
    const togglePropertyModal = () => setPropertyModalShow(!propertyModalShow);
    const [additionalNote, setAdditionalNote] = useState('');

    const [itemAttributes, setItemAttributes] = useState<{ [key: string]: { [attribute: string]: string } }>({});
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [isDiscard, SetDiscard] = useState(false);


    const [discardShow, setDiscardModalShow] = useState(false);
    const toggleDiscardModal = () => setDiscardModalShow(!discardShow);

    const navigate = useNavigate()
    const generatePdfDocument = async (document:any, fileName:any) => {
        const blob = await pdf(document).toBlob();
        const url = URL.createObjectURL(blob);
        const printWindow = window.open(url);
        printWindow?.print();
      };
      

    const handlePrint = () => {
        const document = <PrintDocument data={checklistData} data2={checklistData2} data3={templateData}/>; // Your document goes here
        generatePdfDocument(document, 'report.pdf');
      };


      const getTemplateData = async (template_id:any) => {
        const template_data = await GetTemplateByIdApi(template_id);
    
        if (template_data.status === 100) {
            console.log("this is template", template_data);
            setTemplateData(template_data.data);
    
        }
    }
      const handleExport = (data2:any) => {
        // Ensure data2 is an array before exporting
        if (Array.isArray(data2)) {
          exportToExcel(data2, 'exported_data');
        } else {
          console.error('data2 is not an array');
        }
      };


    let { id } = useParams();
    const [checklistData, setChecklistData] = useState<any>();
    const [checklistData2, setChecklistData2] = useState<any>([]);
    const [checklistExcel, setchecklistExcel] = useState<any>([]);
    useEffect(() => {
        GetChecklistById()
        GetExcelChecklistById()
    }, []);
    
    const GetChecklistById= async()=>{

        const checkist_data = await GetChecklistByIdApi(id);
        console.log(checkist_data)
        let data_array:any=[]
        if(checkist_data.status==100){
         
            getTemplateData(checkist_data.data.template_id)
              setChecklistData(checkist_data.data)
              setChecklistData2(checkist_data.data.action_items.data)
            //  setChecklistData2(checkist_data.data)
            //   setAdditionalNote(checkist_data.data.additional_note)
        }
        
    }


    const GetExcelChecklistById= async()=>{

        const checkist_data = await getChecklistExcelApi(id);
        console.log(checkist_data)
        let data_array:any=[]
        if(checkist_data.status==100){
         
      
            setchecklistExcel(checkist_data.data)
              
            //  setChecklistData2(checkist_data.data)
            //   setAdditionalNote(checkist_data.data.additional_note)
        }
        
    }

    const addData=(type:any,data:any,id:any,name:any,attribute_id:any,options:any)=>{
        setDataType(type)
        setDataValue(data)
        setRowId(id)
        setAttributeName(name)
        setAttributeId(attribute_id)
        setOptions(options)
      togglePropertyModal()

    }
    const findAttributeValue=(id:any,attribute_array:Array<any>)=>{
        const foundItem = attribute_array.find(item => item.attribute_id === id);
        console.log(id)
        console.log(foundItem)
        return foundItem ? foundItem : "";
    
      }  


      const updateJson = (value: string) => {
        setPropertyModalShow(false);
    
        // Dynamically update the itemAttributes state with the new value based on rowId and attributeName
        setItemAttributes(prevAttributes => ({
            ...prevAttributes,
            [rowid]: {
                ...prevAttributes[rowid],
                [attributeId]: value // Use attributeName directly without assuming specific attributes
            }
        }));
    };

return(<div>

<div>
<div>
      <button type="button" className="checklist-view-btn mb-2" > <span className='pe-2'><img src={checklistbtn} /></span>
      {checklistData && checklistData.template_name}      </button>

 
    </div>
<div className="grey-box">

    <div className="row">
        <div className="col-lg-2 col-5 grey-labels">
        Property Name
        </div>
        <div className="col-lg-1 col-1">
            :
        </div>
        <div className="col-lg-3 col-6 grey-values">
        {checklistData && checklistData.property_name} 
        </div>
    </div>


    <div className="row">
        <div className="col-2 grey-labels">
        Submitted By
        </div>
        <div className="col-1">
            :
        </div>
        <div className="col-3 grey-values">
        {(checklistData && checklistData.submitted_by)? checklistData.submitted_by:"N/A"} 
        </div>
    </div>

    <div className="row">
        <div className="col-2 grey-labels">
        Submitted On
        </div>
        <div className="col-1">
            :
        </div>
        <div className="col-3 grey-values">
        {(checklistData && checklistData.submitted_on)?checklistData.submitted_on:"N/A"} 
        </div>
    </div>

    <div className="row">
        <div className="col-lg-2 col-5  grey-labels">
        Created By
        </div>
        <div className="col-lg-1 col-1">
            :
        </div>
        <div className="col-lg-3 col-6 grey-values">
        {checklistData && checklistData.created_by} 
        </div>
    </div>

    <div className="row">
        <div className="col-lg-2 col-5  grey-labels">
        Created On
        </div>
        <div className="col-lg-1 col-1">
            :
        </div>
        <div className="col-lg-3 col-6 grey-values">
        {checklistData && checklistData.created_on} 
        </div>
    </div>

    <div className="row">
        <div className="col-lg-2 col-5 grey-labels">
        Current Status
        </div>
        <div className="col-lg-1 col-1">
            :
        </div>
        <div className="col-lg-3 col-6 ">
            <span className="status-label">   {checklistData && valueMapping2[checklistData.status]} </span>
        
        </div>
    </div>

</div>



{/* {checklistData2 && checklistData2.map((value:any)=>(
    <>
<div className="pt-3 pb-3 d-flex justify-content-between">

{value.is_completed==1 &&  <div className="complete-status-btn">
        Complete
    </div>}

    {value.is_completed ==0 &&    <div className="incomplete-status-btn">
        Incomplete
    </div>}

    <div className="action-item">
        Action Item : {value.action_item}
    </div>

    <div>
    <div className='action-txt action-txt2 d-flex align-items-center justify-content-between'>{value.priority} priority <div className={`ms-2 me-5 ${value.priority=="high"?'indicator':value.priority=="medium"?'indicator2':value.priority=="low"?'indicator3':''}`}></div></div>

    </div>
</div>

{value.attributes && value.attributes.map((attributes:any)=>(
    <div className="attribute-box mb-3">

    <p className="attribute-header">{attributes.name}</p>

{!attributes.value.includes('taskBoard/') &&    <p className="attribute-value">
   {attributes.value ?attributes.value:'No Value'}
   
    </p>}


    {attributes.value.includes('taskBoard/') &&
    <a className="attribute-value" target="blank" href={'https://taskboard-images.s3.amazonaws.com/'+attributes.value} download={true}>{attributes.value}</a>}

</div>
))}

<div className="comment-box mb-3">

    <p className="action-header">Comment</p>

    <p className="action-value">
   {value.comment?value.comment:'No Comments Added'}
    </p>
</div>


<div className="attachment-box">
<p className="attachment-header">Attachment</p>
<p className="attachment-value" style={{textDecoration:'None'}}>{value.attachments.length==0 && 'No attachments'}</p>
{value.attachments && value.attachments.map((image:any)=>(
    <a className="attachment-value" target="blank" href={'https://taskboard-images.s3.amazonaws.com/'+image.source_url} download={true}>{image.source_url}</a>
))}

</div>
</>
))} */}



<div className='pt-4 scrollable-row'>
 {checklistData2 && checklistData2.map((value:any)=>(   value.is_active? <div className='pb-4 mb-2 d-flex' >
 <div className='col-1 text-center'>

        </div>

        <div className='col-3 action-txt3 text-left'>{value.action_item}</div>

{templateData && templateData.priority_is_active==1 &&        <div className='col-3 action-txt action-txt2 d-flex align-items-center justify-content-between'>{value.priority} priority <div className={`ms-2 me-5 ${value.priority=="high"?'indicator':value.priority=="medium"?'indicator2':value.priority=="low"?'indicator3':''}`}></div></div>}
{templateData && templateData.attachment_is_active==1 &&        <div className='col-2'><button  className='file' onClick={()=>addData("file",value.attachments,value.id,"Attachment","attachments",[])}>{value.attachments && value.attachments.length>0 ?value.attachments.length + ' Attachment':"Attachment"}</button></div>}
        
{ templateData && templateData.comment_is_active==1 &&       <div className='col-2' title={value.comment}><button className='comment' onClick={()=>addData("textarea2",value.comment,value.id, "Comment","comment",[])}>
  <span className='elipsis-text'>{value.comment?value.comment:"Comment"}</span> </button></div>}
        
        {/* <div className='col-2'><button className='comment' onClick={()=>addData("textarea",value.comment,value.id, "Comment","comment")}>Comment</button></div>

        <div className='col-2'><button className='comment' onClick={()=>addData("textarea",value.comment,value.id, "Comment","comment")}>Comment</button></div> */}

        {templateData && templateData.attributes.map((attributes:any)=>(
              <div className='col-2'><button className='comment' onClick={()=>addData(attributes.type,findAttributeValue(attributes.id,value.attributes),value.id, attributes.name,attributes.id,attributes.options)}> <span className='elipsis-text'>{attributes.type!=='files' && findAttributeValue(attributes.id,value.attributes)?findAttributeValue(attributes.id,value.attributes).value:attributes.type=='files' && findAttributeValue(attributes.id,value.attributes)?'1 file':attributes.name} </span> </button></div>

        ))}

      </div>:<></>
))}
    </div>


</div>

<div className="pt-3 pb-4 d-flex justify-content-end">
    <button onClick={()=>navigate('/checklist-management')} className="discard-btn me-3">Cancel</button>
    <button onClick={()=>handlePrint()} className="editsave-btn me-3">Print</button>
    <button onClick={()=>handleExport(checklistExcel)} className="editsave-btn me-3">Export Excel</button>

    </div>



    {/* <PDFDownloadLink document={<PrintDocument data={data} />} fileName="checklist.pdf">
        {({ blob, url, loading, error }) =>
          loading ? 'Loading document...' : 'Download now!'
        }
      </PDFDownloadLink> */}

{/* <PDFViewer width={1000} height={600}>
<PrintDocument data={checklistData} data2={checklistData2} />
      </PDFViewer> */}

<ReusableModal
        show={propertyModalShow}
        toggleModal={togglePropertyModal}
        title={"Add " + attributeName}
        is_title={true}
      >
     <DynamicInput data={dataValue} type={dataType} onValueChange={updateJson} name={attributeName} options={options} submit_disabled={true}/>
      </ReusableModal>
</div>);
}

export default PrintChecklist;