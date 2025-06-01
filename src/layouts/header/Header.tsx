import React from 'react';
import './Header.scss';
// import logo from '../../assets/logo.png';

const Header : React.FC=()=>{
return(
<div className='row header'>
    <div className='col-lg-6 col-12'>
        <div className='col-4 col-lg-4 pt-2'>
{/* <img className='img-fluid' src={logo} alt="logo"/> */}
</div>
</div>
</div>)
;
}

export default Header;