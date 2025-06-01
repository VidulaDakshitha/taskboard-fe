import { useEffect, useState } from 'react';
import { Table2 } from '../../../components/Table2/Table';
import { BsChevronCompactRight } from "react-icons/bs";
import registerbtn from '../../../assets/register-btn.png'
import ReusableModal from '../../../components/Modal/Modal';
import Pagination from '../../../components/Pagination/Pagination';
import resetbtn from "../../../assets/load.png";
import applybtn from "../../../assets/apply-btn.png"
import { useParams } from 'react-router-dom';
import Select from 'react-select';
import { GetCompanyApplicationsApi, AssignApplicationToCompanyApi } from '../../../services/CompanyApplications.service';
import { ApplicationGetApi } from '../../../services/ApplicationManagement.service';
import { jsonToUrlParams } from '../../../utils/json_to_params_util.service';

export const CompanyApplications = () => {
    let { id } = useParams();
    var tablePageIndex = 1;
    const [currentPage, setCurrentPage] = useState(tablePageIndex);
    const [itemsPerPage, setitemsPerPage] = useState(10);
    const [dataCount, setDataCount] = useState<number>(0);
    const headers = ['App Name', 'App Code', 'Status'];
    const keys = ['name', 'code', 'status'];

    const [applicationData, setApplicationData] = useState<any[]>([]);
    const [availableApplications, setAvailableApplications] = useState<any[]>([]);
    const [selectedApplication, setSelectedApplication] = useState<any>(null);
    const [modalShow, setModalShow] = useState(false);
    const toggleModal = () => setModalShow(!modalShow);

    const [searchName, setSearchName] = useState('');
    const [searchStatus, setSearchStatus] = useState('');
    const [isReset, SetisReset] = useState(false);

    useEffect(() => {
        GetApplications();
        GetAvailableApplications();
    }, [searchName, searchStatus, isReset]);

    const GetAvailableApplications = async () => {
        try {
            const response = await ApplicationGetApi();
            console.log(response)
            if (response.status === 100) {
                const formattedData = response.data.map((app: any) => ({
                    value: app.code,
                    label: app.code
                }));
                setAvailableApplications(formattedData);
            }
        } catch (error) {
            console.error('Error fetching available applications:', error);
        }
    };

    const GetApplications = async () => {
        try {
            const params = {
                page: tablePageIndex,
                limit: itemsPerPage,
                name: searchName,
                is_active: searchStatus,
                company_id: id
            };
            
            const response = await GetCompanyApplicationsApi(jsonToUrlParams(params));
            if (response.status === 100) {
                const formattedData = response.data.map((app: any) => ({
                    name: app.application_name,
                    code: app.application_code,
                    status: app.is_active ? 'Active' : 'Inactive'
                }));
                setApplicationData(formattedData);
                setDataCount(response.count);
            }
        } catch (error) {
            console.error('Error fetching applications:', error);
        }
    };

    const handleAssignApplication = async () => {
        if (!selectedApplication) return;
        console.log(selectedApplication)
        try {
            const response = await AssignApplicationToCompanyApi({
                company_id: id,
                app_code: selectedApplication.value
            });
            
            if (response.status === 100) {
                GetApplications();
                setModalShow(false);
                setSelectedApplication(null);
            }
        } catch (error) {
            console.error('Error assigning application:', error);
        }
    };

    const handlePageChange = async (pageNumber: any) => {
        await setCurrentPage(pageNumber);
        tablePageIndex = pageNumber;
        GetApplications();
    };

    const SearchUsingFilters = () => {
        GetApplications();
    };

    const resetBtn = () => {
        setSearchName('');
        setSearchStatus('');
        SetisReset(!isReset);
    };

    const customStyles = {
        control: (provided: any) => ({
            ...provided,
            minHeight: '38px',
            border: '1px solid #ced4da',
            borderRadius: '4px',
            boxShadow: 'none',
            '&:hover': {
                border: '1px solid #ced4da'
            }
        }),
        option: (provided: any, state: any) => ({
            ...provided,
            backgroundColor: state.isSelected ? '#007bff' : state.isFocused ? '#f8f9fa' : 'white',
            color: state.isSelected ? 'white' : '#212529',
            '&:hover': {
                backgroundColor: state.isSelected ? '#007bff' : '#f8f9fa'
            }
        })
    };

    return (
        <div>
            <div className='pb-4 pt-4 d-flex justify-content-end'>
                <div>
                    <button type="button" className="register-modal-btn" onClick={toggleModal}>
                        <span className='pe-2'><img src={registerbtn} alt="register" /></span>
                        Assign Application
                    </button>
                </div>
            </div>

            <div className="filter-box mt-3">
                <div className="row filter-margin">
                    <div className="col-6 col-md-3 col-lg-3">
                        <label className="filter-label">App Name</label>
                        <input 
                            value={searchName} 
                            onChange={(e) => setSearchName(e.target.value)} 
                            className="mt-1 filter-select" 
                            placeholder="Enter app name" 
                        />
                    </div>

                    <div className="col-6 col-md-3 col-lg-3">
                        <label className="filter-label">Status</label>
                        <select 
                            value={searchStatus} 
                            onChange={(e) => setSearchStatus(e.target.value)} 
                            className="mt-1 filter-select"
                        >
                            <option value="">Select status</option>
                            <option value="1">Active</option>
                            <option value="0">Inactive</option>
                        </select>
                    </div>

                    <div className="col-6 col-md-3 col-lg-3 d-flex align-items-center">
                        <div className="d-flex align-items-center">
                            <button onClick={SearchUsingFilters} type="button" className="apply-btn me-2">
                                <span className='pe-2'><img src={applybtn} alt="apply" /></span>
                                Apply
                            </button>
                            <span onClick={resetBtn} style={{cursor:'pointer'}}>
                                <img width={15} className="img-fluid" src={resetbtn} alt="reset" />
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <Table2 
                headers={headers} 
                data={applicationData} 
                keys={keys} 
                isActionButton={false}
            />

            <Pagination 
                itemsPerPage={itemsPerPage} 
                count={dataCount} 
                currentPage={currentPage} 
                onPageChange={handlePageChange} 
            />

            <ReusableModal
                show={modalShow}
                toggleModal={toggleModal}
                title="Assign Application"
            >
                <div className="p-3">
                    <div className="mb-3">
                        <label className="form-label">Select Application</label>
                        <Select
                            options={availableApplications}
                            value={selectedApplication}
                            onChange={setSelectedApplication}
                            styles={customStyles}
                            placeholder="Select an application"
                            isClearable
                        />
                    </div>
                    <div className="d-flex justify-content-end">
                        <button 
                            className="btn btn-primary" 
                            onClick={handleAssignApplication}
                            disabled={!selectedApplication}
                        >
                            Assign
                        </button>
                    </div>
                </div>
            </ReusableModal>
        </div>
    );
}; 