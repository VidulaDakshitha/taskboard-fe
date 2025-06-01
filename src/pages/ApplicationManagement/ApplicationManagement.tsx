import { useEffect, useState } from 'react';

import { Table2 } from '../../components/Table2/Table';
import { BsChevronCompactRight } from 'react-icons/bs';
import registerbtn from '../../assets/register-btn.png'
import ReusableModal from '../../components/Modal/Modal';

import { jsonToUrlParams } from '../../utils/json_to_params_util.service';
import { CompanyGetApi } from '../../services/UserManagement.service';
import { Table } from '../../components/Table/Table';
import { ApplicationGetApi } from '../../services/ApplicationManagement.service';
import { CreateApps } from './CreateCompany/CreateApps';




export const  ApplicationManagement = () =>{
    var tablePageIndex = 1
    const [currentPage, setCurrentPage] = useState(tablePageIndex);
    const [itemsPerPage, setitemsPerPage] = useState(10);
    const [dataCount, setDataCount] = useState<number>(0);
    const headers = ['App Name','App Code','Status','Action'];
    const keys = ['name','code', 'status'];

    const [propertyViewModalShow, setPropertyViewModalShow] = useState(false);
    const togglePropertyViewModal = () => setPropertyViewModalShow(!propertyViewModalShow);

    const [applicationData, setApplicationData] = useState([]);

    const handleActionClick = (rowData: { [key: string]: any }) => {
        // handle the click event
        console.log('Button clicked for:', rowData);

      };

      useEffect(() => {
        GetCompanies();
    }, []);
    

      const GetCompanies= async()=>{
        let params = {
          page: tablePageIndex,
          limit: itemsPerPage,

      };
          
          const application_data = await ApplicationGetApi(jsonToUrlParams(params));
          console.log(application_data)
          let data_array:any=[]
          if(application_data.status==100){
              setDataCount(application_data.count)
              for(let i=0;i<application_data.data.length;i++){
                 
  
                  let data_json=  {
                      "id": application_data.data[i].id,
                      "name": application_data.data[i].name,
                      "status":application_data.data[i].is_active?"Active":"InActive",
                      "code":application_data.data[i].code,
                      "created_by_id": 3,
                      "created_on": "2023-11-10 06:33:06"
                  }
      
                  data_array= [data_json,...data_array]
  
              }
  
              setApplicationData(data_array)
              
          }
          
      }
      

      const closeCreateProperty=()=>{
        GetCompanies()
        setPropertyViewModalShow(false)
    }

    const renderActionButton = (row: { [key: string]: any }) => {

        return <div className='d-flex'>
        <button className='view-btn ms-2' onClick={()=>console.log()}>Update</button>
     </div>;
    
    };
    return(
        <div className='main-content  fade-in'>
                   <div className="d-flex">
                <p className="breadcrumb pe-2">Management</p>
                <BsChevronCompactRight/>
                <p className="breadcrumb ps-2">Applications</p>
            </div>


            <div className='pb-4 pt-4  d-flex justify-content-end'>
                {/* <div>
                    <input value={search} onChange={(e)=>setSearchData(e.target.value)} className='search-input' placeholder='Search Here' />
                </div> */}

                <div>
      <button type="button" className="register-modal-btn" onClick={togglePropertyViewModal}> <span className='pe-2'><img src={registerbtn} /></span>
Create App      </button>

    </div>


            </div>
            
            <Table headers={headers} data={applicationData} renderButton={renderActionButton} keys={keys} isActionButton={true} navigation='/view-company/'/>


            <ReusableModal
        show={propertyViewModalShow}
        toggleModal={togglePropertyViewModal}
        title="Create App"
      >
           <CreateApps updateData={()=>closeCreateProperty()}/>
      </ReusableModal>
        </div>
    )
}