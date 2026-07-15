document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.floating-social-icons, .whatsapp-float').forEach(function (node) {
        node.remove();
    });

    if (!document.querySelector('.shared-floating-socials')) {
        const floatingSocials = document.createElement('div');
        floatingSocials.className = 'floating-social-icons shared-floating-socials';
        floatingSocials.innerHTML = `
            <a href="https://wa.me/917904005588?text=Hello%20IBEXMOTO" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" class="floating-social-icon whatsapp-shared-icon">
                <svg width="20" height="20" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                    <path d="M16 3C8.82 3 3 8.82 3 16c0 2.5.73 4.93 2.1 7L3 29l6.22-2.04A12.9 12.9 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.6c-2.03 0-4.01-.55-5.73-1.6l-.41-.24-3.69 1.21 1.2-3.59-.27-.43A10.5 10.5 0 1 1 16 26.6zm5.76-7.88c-.31-.15-1.82-.9-2.11-1-.28-.1-.48-.15-.68.16s-.78 1-.96 1.21c-.17.2-.35.23-.66.08-.31-.15-1.29-.47-2.46-1.5-.91-.81-1.53-1.8-1.71-2.11-.18-.31-.02-.48.13-.63.13-.13.31-.35.46-.53.15-.18.2-.31.31-.51.1-.2.05-.38-.03-.53-.08-.15-.68-1.63-.93-2.23-.25-.6-.5-.51-.68-.52h-.58c-.2 0-.53.08-.8.38-.28.31-1.06 1.03-1.06 2.5s1.08 2.89 1.23 3.09c.15.2 2.12 3.24 5.13 4.54.72.31 1.29.49 1.73.63.73.23 1.39.2 1.92.12.58-.09 1.82-.74 2.08-1.46.26-.72.26-1.33.18-1.46-.08-.13-.28-.21-.59-.36z"/>
                </svg>
            </a>
            <a href="https://www.instagram.com/ibexmoto?igsh=MTRmY3N2NzZ4MnVhdA==" target="_blank" rel="noopener noreferrer" aria-label="Visit our Instagram page" class="floating-social-icon instagram-icon">
                <span class="icon-instgram" aria-hidden="true"></span>
            </a>
            <a href="https://www.facebook.com/ibexmoto" target="_blank" rel="noopener noreferrer" aria-label="Visit our Facebook page" class="floating-social-icon facebook-icon">
                <span class="icon-facebook" aria-hidden="true"></span>
            </a>
        `;
        document.body.appendChild(floatingSocials);
    }

    const existingFooter = document.querySelector('footer.footer');
    if (!existingFooter) return;

    const sharedFooterContainer = document.createElement('div');
    sharedFooterContainer.id = 'shared-footer';
    existingFooter.insertAdjacentElement('beforebegin', sharedFooterContainer);

    existingFooter.remove();

    sharedFooterContainer.innerHTML = `
        <footer class="footer">
            <div class="top-footer">
                <div class="container">
                    <div class="content-top-footer">
                        <div class="footer-logo logo">
                            <div class="logo-wrapper">
                                <a href="aboutus.html">
                                    <img src="images/logo/logo.png" alt="Logo">
                                </a>
                                <div class="logo-text">
                                    <span>GLOBAL<br>EXPLORATIONS</span>
                                </div>
                            </div>
                        </div>

                        <div class="footer-socials flex-center">
                            <span class="text-social">Follow Us:</span>
                            <ul class="list-social flex-center">
                                <li>
                                    <a href="https://wa.me/917904005588?text=Hello%20IBEXMOTO" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><span class="box-icon w-44 social"><svg width="20" height="20" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3C8.82 3 3 8.82 3 16c0 2.5.73 4.93 2.1 7L3 29l6.22-2.04A12.9 12.9 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.6c-2.03 0-4.01-.55-5.73-1.6l-.41-.24-3.69 1.21 1.2-3.59-.27-.43A10.5 10.5 0 1 1 16 26.6zm5.76-7.88c-.31-.15-1.82-.9-2.11-1-.28-.1-.48-.15-.68.16s-.78 1-.96 1.21c-.17.2-.35.23-.66.08-.31-.15-1.29-.47-2.46-1.5-.91-.81-1.53-1.8-1.71-2.11-.18-.31-.02-.48.13-.63.13-.13.31-.35.46-.53.15-.18.2-.31.31-.51.1-.2.05-.38-.03-.53-.08-.15-.68-1.63-.93-2.23-.25-.6-.5-.51-.68-.52h-.58c-.2 0-.53.08-.8.38-.28.31-1.06 1.03-1.06 2.5s1.08 2.89 1.23 3.09c.15.2 2.12 3.24 5.13 4.54.72.31 1.29.49 1.73.63.73.23 1.39.2 1.92.12.58-.09 1.82-.74 2.08-1.46.26-.72.26-1.33.18-1.46-.08-.13-.28-.21-.59-.36z"/></svg></span></a>
                                </li>
                                <li>
                                    <a href="https://www.instagram.com/ibexmoto?igsh=MTRmY3N2NzZ4MnVhdA==" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><span class="box-icon icon-instgram w-44 social"></span></a>
                                </li>
                                <li>
                                    <a href="https://www.facebook.com/ibexmoto" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><span class="box-icon icon-facebook w-44 social"></span></a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <div class="inner-footer">
                <div class="container">
                    <div class="row">
                        <div class="col-lg-6 col-md-6 col-sm-6">
                            <div class="widget-box">
                                <div class="widget-title mb-6">
                                    <div class="text-white h4">Contact us</div>
                                </div>
                                <div class="widget-info">
                                    <div class="widget-contact">
                                        <div class="icon">
                                            <img src="images/icons/phone-call.svg" alt="phone">
                                        </div>
                                        <div class="content">
                                            <span>Booking Number</span>
                                            <div class="h4">+91 79040 05588</div>
                                        </div>
                                    </div>
                                    <div class="widget-contact">
                                        <div class="icon">
                                            <img src="images/icons/mail.svg" alt="mail">
                                        </div>
                                        <div class="content">
                                            <span>Need live help</span>
                                            <p>Ride.ibexmoto@gmail.com</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-lg-6 col-md-6 col-sm-6">
                            <div class="widget-box">
                                <div class="widget-title mb-6">
                                    <div class="text-white h4">About Us</div>
                                </div>
                                <div class="widget-tour">
                                    <ul class="tour-list tf-grid-layout tf-col-2 gap-list">
                                        <li class="tour-item">
                                            <a href="contactus.html">
                                                <span class="icon icon-CaretRight"></span>
                                                Contact
                                            </a>
                                        </li>
                                        <li class="tour-item">
                                            <a href="aboutus.html#why-choose-ibexmoto">
                                                <span class="icon icon-CaretRight"></span>
                                                Why choose us?
                                            </a>
                                        </li>
                                        <li class="tour-item">
                                            <a href="liststylefullwidth.html">
                                                <span class="icon icon-CaretRight"></span>
                                                Our tour
                                            </a>
                                        </li>
                                        <li class="tour-item">
                                            <a href="aboutus.html#faq-overview">
                                                <span class="icon icon-CaretRight"></span>
                                                FAQs
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="bottom-footer">
                <div class="container">
                    <div class="content-bottom">
                        <div class="copy-right">
                            Copyright © 2026 <a href="index.html" class="fw-bold">IbexMoto</a>. Developed by Ebenezarkanmani & Bharathi
                        </div>
                        
                    </div>
                </div>
            </div>
        </footer>
    `;
});
