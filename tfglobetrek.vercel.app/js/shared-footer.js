document.addEventListener('DOMContentLoaded', function () {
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
                                <a href="index.html">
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
                                    <a href="https://www.facebook.com/" aria-label="Facebook"><span class="box-icon icon-facebook w-44 social"></span></a>
                                </li>
                                <li>
                                    <a href="https://www.linkedin.com/" aria-label="Linked"><span class="box-icon icon-linked w-44 social"></span></a>
                                </li>
                                <li>
                                    <a href="https://www.instagram.com/" aria-label="Instgram"><span class="box-icon icon-instgram w-44 social"></span></a>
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
                                            <img src="images/icons/map.svg" alt="map">
                                        </div>
                                        <div class="content">
                                            <span>Our office</span>
                                            <p>2118 Thornridge Cir. Syracuse, Connecticut 35624</p>
                                        </div>
                                    </div>
                                    <div class="widget-contact">
                                        <div class="icon">
                                            <img src="images/icons/phone-call.svg" alt="phone">
                                        </div>
                                        <div class="content">
                                            <span>Booking Number</span>
                                            <div class="h4">(229) 555-0109</div>
                                        </div>
                                    </div>
                                    <div class="widget-contact">
                                        <div class="icon">
                                            <img src="images/icons/mail.svg" alt="mail">
                                        </div>
                                        <div class="content">
                                            <span>Need live help</span>
                                            <p>themesflat@gmail.com</p>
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
                                            <a href="contactus.html">
                                                <span class="icon icon-CaretRight"></span>
                                                Why choose us?
                                            </a>
                                        </li>
                                        <li class="tour-item">
                                            <a href="liststyle.html">
                                                <span class="icon icon-CaretRight"></span>
                                                Our tour
                                            </a>
                                        </li>
                                        <li class="tour-item">
                                            <a href="asqquestion.html">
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
        </footer>
    `;
});
