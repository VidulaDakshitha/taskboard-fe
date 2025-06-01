import { useNavigate } from 'react-router-dom';
import SubmitButton from '../../../components/SubmitButton/SubmitButton';
import './CreateApps.scss';
import { useState } from 'react';
import toast from 'react-hot-toast';
// import { companyApi } from '../../../services/company.service';
import templateImg from '../../../assets/templateCreate.png';
import { CompanyApi } from '../../../services/UserManagement.service';
import { ApplicationCreate } from '../../../services/ApplicationManagement.service';
type CompanyProps = {
    updateData :()=>void;
  };


export const CreateApps = ({ updateData }: CompanyProps) =>{


    const navigate = useNavigate()
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [description, setDescription] = useState('');
    const [isDisabled, setDisabled] = useState(false);
    const createApp=async()=>{

        if(!name){
            return toast.error("You cannot leave company name blank");
            
        }

        let data={
            name:name,
            code:code,
            description:description
        }

        const verify = await ApplicationCreate(data)

        if(verify.status==100){
            updateData()
            return toast.success("Successfully created company")
        }else{
            return toast.error(verify.message);
        }

        

    }
    return (
        <div>
   <div className="row">
        <div className="col-12 col-md-6 col-lg-6 d-flex justify-content-center align-items-center ">
             <img className="img-fluid" src={templateImg} /> 
        </div>

        <div className="col-12 col-md-6 col-lg-6">

        <div className='pb-3'>
                    <p className='viewuser-heading'>Create New Application</p>
                    <p className='viewuser-heading2'>Please enter your app details.</p>
                </div>


                <div  className="pb-4">
    <label className="input_label_style2">App Name</label>
    <input value={name} onChange={(e)=>setName(e.target.value)} className=" mt-1 input_style_register" placeholder="Enter the Company Name"/>
</div>


<div  className="pb-4">
    <label className="input_label_style2">App Code</label>
    <input value={code} onChange={(e)=>setCode(e.target.value)} className=" mt-1 input_style_register" placeholder="Enter the App Code"/>
</div>


<div  className="pb-4">
    <label className="input_label_style2">App Description</label>
    <textarea value={description} onChange={(e)=>setDescription(e.target.value)} className=" mt-1 txt-area" placeholder="Enter the App Description"/>
</div>
{/* <ul className='pt-5 pb-3'>
    <li>Build out reusable templates and save it. You can add your new task by using it.</li>
    <li>You can also reuse the templates by duplicating them.</li>
</ul> */}



<div className="pt-3 d-flex justify-content-end">
   
    <SubmitButton
        isDisabled={isDisabled}
        buttonText="Save"
        onClickHandler={createApp}
        is_loading={isDisabled}
        classname="propertysave-btn"
      />
</div>


        </div>

        </div>
        </div>
    )
}